import { Module } from '@nestjs/common';
import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

// ── DTO ───────────────────────────────────────────────────────────────────────
export class CreateInsuranceDto {
  @ApiProperty() @IsString() debtId: string;
  @ApiProperty({ enum: ['BASIC', 'INTERMEDIATE', 'PREMIUM'] })
  @IsEnum(['BASIC', 'INTERMEDIATE', 'PREMIUM'])
  type: 'BASIC' | 'INTERMEDIATE' | 'PREMIUM';
}

const COVERAGE_MAP = { BASIC: 30, INTERMEDIATE: 60, PREMIUM: 100 };
const PREMIUM_RATE = { BASIC: 0.02, INTERMEDIATE: 0.04, PREMIUM: 0.08 };

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class InsuranceService {
  constructor(private prisma: PrismaService, private redis: RedisService) {}

  async create(dto: CreateInsuranceDto) {
    const debt = await this.prisma.debt.findUnique({ where: { id: dto.debtId } });
    if (!debt) throw new NotFoundException('Debt not found');

    const coverage = COVERAGE_MAP[dto.type];
    const premium = Number(debt.amount) * PREMIUM_RATE[dto.type];
    const expiresAt = new Date(debt.dueDate);
    expiresAt.setDate(expiresAt.getDate() + 30);

    const policy = await this.prisma.insurancePolicy.create({
      data: {
        debtId: dto.debtId,
        type: dto.type as any,
        coveragePercentage: coverage,
        premium,
        expiresAt,
      },
    });

    await this.prisma.debt.update({ where: { id: dto.debtId }, data: { isInsured: true } });
    await this.redis.invalidatePattern(`debts:store:*`);
    return policy;
  }

  async findByStore(storeId: string) {
    return this.prisma.insurancePolicy.findMany({
      where: { debt: { storeId } },
      include: { debt: { include: { customer: { select: { fullName: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async claim(policyId: string) {
    const policy = await this.prisma.insurancePolicy.findUnique({
      where: { id: policyId },
      include: { debt: true },
    });
    if (!policy) throw new NotFoundException('Policy not found');

    const coveredAmount = (Number(policy.debt.remainingAmount) * Number(policy.coveragePercentage)) / 100;

    return this.prisma.insurancePolicy.update({
      where: { id: policyId },
      data: { status: 'CLAIMED', claimedAt: new Date(), coveredAmount },
    });
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@ApiTags('Insurance')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('insurance')
export class InsuranceController {
  constructor(private readonly service: InsuranceService) {}

  @Post()
  @ApiOperation({ summary: 'Create insurance policy for a debt' })
  create(@Body() dto: CreateInsuranceDto) { return this.service.create(dto); }

  @Get()
  @ApiOperation({ summary: 'List all insurance policies for this store' })
  findAll(@CurrentUser('storeId') storeId: string) { return this.service.findByStore(storeId); }

  @Post(':id/claim')
  @ApiOperation({ summary: 'Claim insurance for a defaulted debt' })
  claim(@Param('id') id: string) { return this.service.claim(id); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  controllers: [InsuranceController],
  providers: [InsuranceService],
  exports: [InsuranceService],
})
export class InsuranceModule {}
