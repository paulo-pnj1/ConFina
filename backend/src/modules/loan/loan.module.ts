import { Module } from '@nestjs/common';
import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, IsNumber, IsDateString, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService, EventType } from '../../events/event-bus.service';
import { ScoreModule } from '../score/score.module';
import { ScoreService } from '../score/score.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

// ── DTOs ─────────────────────────────────────────────────────────────────────
export class CreateLoanDto {
  @ApiProperty() @IsString() customerId: string;
  @ApiProperty({ example: 50000, description: 'Principal in Kz' })
  @IsNumber() @Min(1000) @Type(() => Number) principal: number;
  @ApiProperty({ example: 5, description: 'Interest rate percentage' })
  @IsNumber() @Min(0) @Type(() => Number) interestRate: number;
  @ApiProperty({ example: '2026-08-01' }) @IsDateString() dueDate: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class LoanService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
    private scoreService: ScoreService,
  ) {}

  async create(dto: CreateLoanDto, storeId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: dto.customerId },
      include: { riskScore: true },
    });
    if (!customer) throw new NotFoundException('Customer not found');

    // Require minimum score for loan approval
    const score = customer.riskScore?.score ?? 0;
    if (score < 45) {
      throw new BadRequestException(
        `Insufficient credit score (${score}/100). Minimum 45 required for microcredit.`,
      );
    }

    const totalAmount = dto.principal * (1 + dto.interestRate / 100);

    const loan = await this.prisma.loan.create({
      data: {
        customerId: dto.customerId,
        storeId,
        principal: dto.principal,
        interestRate: dto.interestRate,
        totalAmount,
        dueDate: new Date(dto.dueDate),
        notes: dto.notes,
        status: 'ACTIVE',
        approvedAt: new Date(),
      },
      include: { customer: { select: { fullName: true, phone: true } } },
    });

    await this.eventBus.publish(EventType.DEBT_CREATED, {
      loanId: loan.id,
      customerId: dto.customerId,
      amount: dto.principal,
      source: 'loan',
    });

    await this.redis.invalidatePattern(`loans:store:${storeId}:*`);
    return loan;
  }

  async repay(loanId: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id: loanId } });
    if (!loan) throw new NotFoundException('Loan not found');
    if (loan.status !== 'ACTIVE') throw new BadRequestException('Loan is not active');

    const updated = await this.prisma.loan.update({
      where: { id: loanId },
      data: { status: 'PAID', paidAt: new Date() },
    });

    await this.eventBus.publish(EventType.LOAN_REPAID, {
      loanId,
      customerId: loan.customerId,
      amount: Number(loan.totalAmount),
    });

    this.scoreService.recalculate(loan.customerId).catch(() => {});
    await this.redis.invalidatePattern(`loans:store:${loan.storeId}:*`);
    return updated;
  }

  async markDefaulted(loanId: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id: loanId } });
    if (!loan) throw new NotFoundException('Loan not found');

    const updated = await this.prisma.loan.update({
      where: { id: loanId },
      data: { status: 'DEFAULTED' },
    });

    await this.eventBus.publish(EventType.LOAN_DEFAULTED, {
      loanId,
      customerId: loan.customerId,
    });

    this.scoreService.recalculate(loan.customerId).catch(() => {});
    return updated;
  }

  async findAll(storeId: string, page = 1, limit = 20) {
    const cacheKey = `loans:store:${storeId}:p${page}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.loan.findMany({
        where: { storeId },
        skip, take: limit,
        include: { customer: { select: { fullName: true, phone: true, neighborhood: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.loan.count({ where: { storeId } }),
    ]);

    const result = { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    await this.redis.setJson(cacheKey, result, 120);
    return result;
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@ApiTags('Loans')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('loans')
export class LoanController {
  constructor(private readonly service: LoanService) {}

  @Post()
  @ApiOperation({ summary: 'Create a microcredit loan (requires score ≥ 45)' })
  create(@Body() dto: CreateLoanDto, @CurrentUser('storeId') storeId: string) {
    return this.service.create(dto, storeId);
  }

  @Get()
  @ApiOperation({ summary: 'List all loans for this store' })
  findAll(
    @CurrentUser('storeId') storeId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.service.findAll(storeId, page, limit);
  }

  @Patch(':id/repay')
  @ApiOperation({ summary: 'Mark loan as repaid' })
  repay(@Param('id') id: string) { return this.service.repay(id); }

  @Patch(':id/default')
  @ApiOperation({ summary: 'Mark loan as defaulted' })
  markDefaulted(@Param('id') id: string) { return this.service.markDefaulted(id); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports: [ScoreModule],
  controllers: [LoanController],
  providers: [LoanService],
  exports: [LoanService],
})
export class LoanModule {}
