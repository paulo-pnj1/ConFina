import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService, EventType } from '../../events/event-bus.service';
import { ScoreService } from '../score/score.service';
import { CreateDebtDto, UpdateDebtDto, DebtQueryDto } from './dto/debt.dto';

@Injectable()
export class DebtService {
  private readonly logger = new Logger(DebtService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
    private scoreService: ScoreService,
  ) {}

  async create(dto: CreateDebtDto, storeId: string, userId: string) {
    // Verify customer exists
    const customer = await this.prisma.customer.findUnique({
      where: { id: dto.customerId },
      include: { riskScore: true },
    });
    if (!customer) throw new NotFoundException('Customer not found');

    // Check risk - warn if high risk (don't block, let store decide)
    const score = customer.riskScore?.score ?? 50;
    const riskWarning = score < 20 ? 'HIGH_RISK_CUSTOMER' : score < 45 ? 'MEDIUM_RISK_CUSTOMER' : null;

    const debt = await this.prisma.debt.create({
      data: {
        customerId: dto.customerId,
        storeId,
        createdById: userId,
        amount: dto.amount,
        remainingAmount: dto.amount,
        dueDate: new Date(dto.dueDate),
        description: dto.description,
        totalInstallments: dto.totalInstallments || 1,
        isInsured: dto.isInsured || false,
      },
      include: {
        customer: { select: { fullName: true, phone: true } },
        store: { select: { name: true } },
      },
    });

    // Publish event → triggers score recalculation
    await this.eventBus.publish(EventType.DEBT_CREATED, {
      debtId: debt.id,
      customerId: dto.customerId,
      storeId,
      amount: dto.amount,
    });

    // Invalidate caches
    await Promise.all([
      this.redis.del(`customer:${dto.customerId}`),
      this.redis.invalidatePattern(`debts:store:${storeId}:*`),
      this.redis.invalidatePattern(`dashboard:${storeId}`),
    ]);

    this.logger.log(`Debt created: ${dto.amount} Kz for ${customer.fullName}`);
    return { ...debt, riskWarning };
  }

  async findAll(storeId: string, query: DebtQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const cacheKey = `debts:store:${storeId}:${JSON.stringify(query)}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const where: any = { storeId };
    if (query.status) where.status = query.status;
    if (query.customerId) where.customerId = query.customerId;
    if (query.isInsured !== undefined) where.isInsured = query.isInsured;

    const [items, total] = await Promise.all([
      this.prisma.debt.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: { select: { id: true, fullName: true, phone: true, neighborhood: true } },
          payments: { orderBy: { createdAt: 'desc' } },
          insurance: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.debt.count({ where }),
    ]);

    const result = { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    await this.redis.setJson(cacheKey, result, 60);
    return result;
  }

  async findOne(id: string) {
    const debt = await this.prisma.debt.findUnique({
      where: { id },
      include: {
        customer: { include: { riskScore: true } },
        payments: { orderBy: { createdAt: 'desc' } },
        insurance: true,
        createdBy: { select: { name: true, role: true } },
      },
    });
    if (!debt) throw new NotFoundException('Debt not found');
    return debt;
  }

  async markOverdue(storeId: string) {
    // Called by a cron job daily
    const result = await this.prisma.debt.updateMany({
      where: {
        storeId,
        status: 'PENDING',
        dueDate: { lt: new Date() },
      },
      data: { status: 'OVERDUE' },
    });

    this.logger.log(`Marked ${result.count} debts as overdue for store ${storeId}`);
    return result;
  }

  async getDashboardStats(storeId: string) {
    const cacheKey = `dashboard:${storeId}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const [totalActive, totalOverdue, totalDefaulted, totalPaid, sumActive] = await Promise.all([
      this.prisma.debt.count({ where: { storeId, status: 'PENDING' } }),
      this.prisma.debt.count({ where: { storeId, status: 'OVERDUE' } }),
      this.prisma.debt.count({ where: { storeId, status: 'DEFAULTED' } }),
      this.prisma.debt.count({ where: { storeId, status: 'PAID' } }),
      this.prisma.debt.aggregate({
        where: { storeId, status: { in: ['PENDING', 'OVERDUE'] } },
        _sum: { remainingAmount: true },
      }),
    ]);

    const stats = {
      totalActive,
      totalOverdue,
      totalDefaulted,
      totalPaid,
      totalAmountActive: Number(sumActive._sum.remainingAmount) || 0,
    };

    await this.redis.setJson(cacheKey, stats, 120);
    return stats;
  }

  async update(id: string, dto: UpdateDebtDto) {
    const debt = await this.findOne(id);
    const updated = await this.prisma.debt.update({ where: { id }, data: dto });
    await this.redis.invalidatePattern(`debts:store:${debt.storeId}:*`);
    return updated;
  }
}
