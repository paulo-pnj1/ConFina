import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService, EventType } from '../../events/event-bus.service';
import { ScoreCalculator } from './calculator/score-calculator';
import { calculateRiskLevel } from '../../common/enums';

@Injectable()
export class ScoreService {
  private readonly logger = new Logger(ScoreService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
    private calculator: ScoreCalculator,
  ) {}

  async getScore(customerId: string) {
    // 1. Try Redis cache first (60s TTL for near-real-time feel)
    const cached = await this.redis.getCachedScore(customerId);
    if (cached !== null) {
      const riskScore = await this.prisma.riskScore.findUnique({
        where: { customerId },
        select: { score: true, riskLevel: true, updatedAt: true },
      });
      return { ...riskScore, cached: true };
    }

    // 2. Hit DB
    const riskScore = await this.prisma.riskScore.findUnique({
      where: { customerId },
      include: {
        scoreHistory: { orderBy: { createdAt: 'desc' }, take: 6 },
      },
    });
    if (!riskScore) throw new NotFoundException('Risk score not found');

    // 3. Cache it
    await this.redis.setCachedScore(customerId, riskScore.score);
    return { ...riskScore, cached: false };
  }

  async recalculate(customerId: string): Promise<void> {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        riskScore: true,
        debts: { select: { status: true, storeId: true } },
        kixikilaMembers: {
          include: {
            payments: { select: { isPaid: true } },
            group: { select: { status: true } },
          },
        },
        loans: { select: { status: true } },
      },
    });

    if (!customer) return;

    const debts = customer.debts;
    const totalPaid = debts.filter((d) => d.status === 'PAID').length;
    const totalOverdue = debts.filter((d) => d.status === 'OVERDUE').length;
    const totalDefaulted = debts.filter((d) => d.status === 'DEFAULTED').length;

    // Unique stores with overdue debt = network penalty
    const storesWithOverdueDebt = new Set(
      debts.filter((d) => ['OVERDUE', 'DEFAULTED'].includes(d.status)).map((d) => d.storeId),
    ).size;

    // Kixikila metrics
    const allKixikilaPayments = customer.kixikilaMembers.flatMap((m) => m.payments);
    const completedCycles = customer.kixikilaMembers.filter((m) => m.group.status === 'COMPLETED').length;
    const missedKixikilaPayments = allKixikilaPayments.filter((p) => !p.isPaid).length;

    // Loan metrics
    const loansRepaid = customer.loans.filter((l) => l.status === 'PAID').length;
    const loansDefaulted = customer.loans.filter((l) => l.status === 'DEFAULTED').length;

    const currentScore = customer.riskScore?.score ?? 50;

    const result = this.calculator.calculate({
      currentScore,
      totalDebts: debts.length,
      totalPaid,
      totalOverdue,
      totalDefaulted,
      paymentStreak: customer.riskScore?.paymentStreak ?? 0,
      completedCycles,
      missedKixikilaPayments,
      loansRepaid,
      loansDefaulted,
      storesWithOverdueDebt,
    });

    // Update DB
    const updated = await this.prisma.riskScore.upsert({
      where: { customerId },
      update: {
        score: result.score,
        riskLevel: result.riskLevel as any,
        totalDebts: debts.length,
        totalPaid,
        totalOverdue,
        totalDefaulted,
        lastCalculatedAt: new Date(),
      },
      create: {
        customerId,
        score: result.score,
        riskLevel: result.riskLevel as any,
        totalDebts: debts.length,
        totalPaid,
        totalOverdue,
        totalDefaulted,
      },
    });

    // Record history
    if (result.delta !== 0) {
      await this.prisma.scoreHistory.create({
        data: {
          riskScoreId: updated.id,
          score: result.score,
          delta: result.delta,
          reason: result.delta > 0 ? 'improvement' : 'deterioration',
        },
      });
    }

    // Update Redis
    await this.redis.setCachedScore(customerId, result.score);
    await this.redis.del(`customer:${customerId}`);

    // Emit event
    await this.eventBus.publish(EventType.SCORE_UPDATED, {
      customerId,
      oldScore: currentScore,
      newScore: result.score,
      delta: result.delta,
      riskLevel: result.riskLevel,
    });

    this.logger.log(
      `Score recalculated: customer=${customerId} ${currentScore}→${result.score} (${result.delta > 0 ? '+' : ''}${result.delta})`,
    );
  }

  async getLeaderboard(storeId: string, riskLevel?: string) {
    const where: any = {};
    if (riskLevel) where.riskLevel = riskLevel;

    return this.prisma.riskScore.findMany({
      where,
      include: {
        customer: { select: { id: true, fullName: true, phone: true, neighborhood: true } },
      },
      orderBy: { score: 'desc' },
      take: 50,
    });
  }

  async getNetworkStats() {
    const cacheKey = 'network:stats';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const [byRisk, avgScore, totalCustomers] = await Promise.all([
      this.prisma.riskScore.groupBy({ by: ['riskLevel'], _count: true }),
      this.prisma.riskScore.aggregate({ _avg: { score: true } }),
      this.prisma.customer.count(),
    ]);

    const stats = {
      totalCustomers,
      averageScore: Math.round(Number(avgScore._avg.score) || 0),
      byRisk,
    };

    await this.redis.setJson(cacheKey, stats, 300);
    return stats;
  }
}
