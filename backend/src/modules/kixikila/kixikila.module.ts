import { Module } from '@nestjs/common';
import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, IsNumber, IsDateString, IsOptional, IsEnum, Min, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService, EventType } from '../../events/event-bus.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

// ── DTOs ─────────────────────────────────────────────────────────────────────
export class CreateGroupDto {
  @ApiProperty({ example: 'Grupo Rangel 2026' }) @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: 'monthly', enum: ['weekly', 'monthly'] })
  @IsEnum(['weekly', 'monthly']) cycleType: string;
  @ApiProperty({ example: 5000 }) @IsNumber() @Min(1) @Type(() => Number) contributionAmount: number;
  @ApiProperty({ example: 10 }) @IsInt() @Min(2) @Type(() => Number) totalCycles: number;
  @ApiProperty({ example: '2026-05-01' }) @IsDateString() startDate: string;
}

export class AddMemberDto {
  @ApiProperty() @IsString() customerId: string;
  @ApiProperty({ example: 1 }) @IsInt() @Min(1) @Type(() => Number) position: number;
}

export class RecordPaymentDto {
  @ApiProperty() @IsString() memberId: string;
  @ApiProperty() @IsInt() @Min(1) @Type(() => Number) cycleNumber: number;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class KixikilaService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
  ) {}

  async createGroup(dto: CreateGroupDto, storeId: string) {
    const group = await this.prisma.kixikilaGroup.create({
      data: {
        name: dto.name,
        description: dto.description,
        cycleType: dto.cycleType,
        contributionAmount: dto.contributionAmount,
        totalCycles: dto.totalCycles,
        startDate: new Date(dto.startDate),
        storeId,
      },
    });
    await this.redis.invalidatePattern(`kixikila:store:${storeId}:*`);
    return group;
  }

  async addMember(groupId: string, dto: AddMemberDto) {
    const [group, customer] = await Promise.all([
      this.prisma.kixikilaGroup.findUnique({ where: { id: groupId } }),
      this.prisma.customer.findUnique({ where: { id: dto.customerId } }),
    ]);
    if (!group) throw new NotFoundException('Group not found');
    if (!customer) throw new NotFoundException('Customer not found');

    const member = await this.prisma.kixikilaMember.create({
      data: { groupId, customerId: dto.customerId, position: dto.position },
      include: { customer: { select: { fullName: true, phone: true } } },
    });

    // Pre-create payment records for all cycles
    const payments = Array.from({ length: group.totalCycles }, (_, i) => ({
      groupId,
      memberId: member.id,
      cycleNumber: i + 1,
      amount: group.contributionAmount,
    }));
    await this.prisma.kixikilaPayment.createMany({ data: payments });

    return member;
  }

  async recordPayment(dto: RecordPaymentDto) {
    const payment = await this.prisma.kixikilaPayment.findFirst({
      where: { memberId: dto.memberId, cycleNumber: dto.cycleNumber },
      include: { member: { include: { customer: true, group: true } } },
    });
    if (!payment) throw new NotFoundException('Payment record not found');
    if (payment.isPaid) throw new NotFoundException('Already paid for this cycle');

    const updated = await this.prisma.kixikilaPayment.update({
      where: { id: payment.id },
      data: { isPaid: true, paidAt: new Date() },
    });

    // Check if all members paid this cycle → advance group cycle
    const groupPayments = await this.prisma.kixikilaPayment.findMany({
      where: { groupId: payment.member.groupId, cycleNumber: dto.cycleNumber },
    });
    const allPaid = groupPayments.every((p) => p.isPaid);

    if (allPaid) {
      await this.prisma.kixikilaGroup.update({
        where: { id: payment.member.groupId },
        data: { currentCycle: { increment: 1 } },
      });

      // Check if group is complete
      const group = payment.member.group;
      if (group.currentCycle + 1 >= group.totalCycles) {
        await this.prisma.kixikilaGroup.update({
          where: { id: group.id },
          data: { status: 'COMPLETED' },
        });
        await this.eventBus.publish(EventType.KIXIKILA_COMPLETED, { groupId: group.id });
      }
    }

    // Trigger score recalculation for this customer
    await this.eventBus.publish(EventType.PAYMENT_MADE, {
      customerId: payment.member.customerId,
      source: 'kixikila',
    });

    return updated;
  }

  async findAll(storeId: string) {
    const cacheKey = `kixikila:store:${storeId}:groups`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const groups = await this.prisma.kixikilaGroup.findMany({
      where: { storeId },
      include: {
        members: {
          include: { customer: { select: { fullName: true, phone: true } } },
          orderBy: { position: 'asc' },
        },
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    await this.redis.setJson(cacheKey, groups, 120);
    return groups;
  }

  async findOne(id: string) {
    const group = await this.prisma.kixikilaGroup.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            customer: { select: { fullName: true, phone: true, neighborhood: true } },
            payments: { orderBy: { cycleNumber: 'asc' } },
          },
          orderBy: { position: 'asc' },
        },
      },
    });
    if (!group) throw new NotFoundException('Group not found');
    return group;
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@ApiTags('Kixikila')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('kixikila')
export class KixikilaController {
  constructor(private readonly service: KixikilaService) {}

  @Post('groups')
  @ApiOperation({ summary: 'Create a new kixikila group' })
  createGroup(@Body() dto: CreateGroupDto, @CurrentUser('storeId') storeId: string) {
    return this.service.createGroup(dto, storeId);
  }

  @Get('groups')
  @ApiOperation({ summary: 'List all kixikila groups for this store' })
  findAll(@CurrentUser('storeId') storeId: string) {
    return this.service.findAll(storeId);
  }

  @Get('groups/:id')
  @ApiOperation({ summary: 'Get kixikila group details with all members and payments' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post('groups/:id/members')
  @ApiOperation({ summary: 'Add a member to a kixikila group' })
  addMember(@Param('id') groupId: string, @Body() dto: AddMemberDto) {
    return this.service.addMember(groupId, dto);
  }

  @Post('payments')
  @ApiOperation({ summary: 'Record a kixikila cycle payment' })
  recordPayment(@Body() dto: RecordPaymentDto) {
    return this.service.recordPayment(dto);
  }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  controllers: [KixikilaController],
  providers: [KixikilaService],
  exports: [KixikilaService],
})
export class KixikilaModule {}
