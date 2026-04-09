import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService, EventType } from '../../events/event-bus.service';
import { ScoreService } from '../score/score.service';

// ── DTO ───────────────────────────────────────────────────────────────────────
export class CreatePaymentDto {
  @ApiProperty({ example: 'debt_uuid_here' })
  @IsString()
  debtId: string;

  @ApiProperty({ example: 2500 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  amount: number;

  @ApiPropertyOptional({ example: 'cash', enum: ['cash', 'mobile_money', 'bank_transfer'] })
  @IsOptional()
  @IsString()
  method?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
    private scoreService: ScoreService,
  ) {}

  async create(dto: CreatePaymentDto, userId: string) {
    const debt = await this.prisma.debt.findUnique({
      where: { id: dto.debtId },
      include: { customer: true },
    });
    if (!debt) throw new NotFoundException('Debt not found');
    if (debt.status === 'PAID') throw new BadRequestException('Debt is already fully paid');

    const paymentAmount = Math.min(dto.amount, Number(debt.remainingAmount));

    // Create payment
    const payment = await this.prisma.payment.create({
      data: {
        debtId: dto.debtId,
        amount: paymentAmount,
        method: dto.method || 'cash',
        notes: dto.notes,
        createdById: userId,
      },
    });

    // Update debt
    const newRemaining = Number(debt.remainingAmount) - paymentAmount;
    const newPaidInstallments = debt.paidInstallments + 1;
    const isFullyPaid = newRemaining <= 0;

    const wasOverdue = debt.status === 'OVERDUE';

    await this.prisma.debt.update({
      where: { id: dto.debtId },
      data: {
        remainingAmount: newRemaining,
        paidInstallments: newPaidInstallments,
        status: isFullyPaid ? 'PAID' : debt.status,
        paidAt: isFullyPaid ? new Date() : undefined,
      },
    });

    // Update payment streak if on time
    if (!wasOverdue && isFullyPaid) {
      await this.prisma.riskScore.update({
        where: { customerId: debt.customerId },
        data: { paymentStreak: { increment: 1 } },
      });
    } else if (wasOverdue) {
      await this.prisma.riskScore.update({
        where: { customerId: debt.customerId },
        data: { paymentStreak: 0 },
      });
    }

    // Publish event → triggers score recalculation
    await this.eventBus.publish(
      isFullyPaid ? EventType.PAYMENT_MADE : EventType.PAYMENT_MADE,
      { debtId: dto.debtId, customerId: debt.customerId, amount: paymentAmount, isFullyPaid },
    );

    // Trigger score recalculation asynchronously
    this.scoreService.recalculate(debt.customerId).catch((err) =>
      this.logger.error(`Score recalc failed for ${debt.customerId}:`, err),
    );

    // Invalidate caches
    await Promise.all([
      this.redis.del(`customer:${debt.customerId}`),
      this.redis.invalidatePattern(`debts:store:${debt.storeId}:*`),
      this.redis.invalidatePattern(`dashboard:${debt.storeId}`),
    ]);

    this.logger.log(`Payment: ${paymentAmount} Kz on debt ${dto.debtId} — ${isFullyPaid ? 'FULLY PAID' : 'partial'}`);
    return { payment, isFullyPaid, remainingAmount: newRemaining };
  }

  async findByDebt(debtId: string) {
    return this.prisma.payment.findMany({
      where: { debtId },
      orderBy: { createdAt: 'desc' },
      include: { createdBy: { select: { name: true } } },
    });
  }

  async findByStore(storeId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({
        where: { debt: { storeId } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          debt: { include: { customer: { select: { fullName: true } } } },
          createdBy: { select: { name: true } },
        },
      }),
      this.prisma.payment.count({ where: { debt: { storeId } } }),
    ]);
    return { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}
