import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RedisService } from '../database/redis.service';
import { EventBusService, EventType } from '../events/event-bus.service';
import { NotificationService } from '../modules/notification/notification.module';

/**
 * CronService — runs scheduled background tasks.
 *
 * In production use @nestjs/schedule:
 *   @Cron('0 8 * * *') // daily at 08:00
 *
 * Here we expose manual trigger endpoints for demonstration.
 */
@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private eventBus: EventBusService,
  ) {}

  /** Mark all past-due PENDING debts as OVERDUE and send SMS alerts */
  async runOverdueCheck(): Promise<{ marked: number }> {
    this.logger.log('Running overdue debt check...');

    // Find all pending debts past due date
    const overdueDebts = await this.prisma.debt.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: new Date() },
      },
      include: {
        customer: { select: { id: true, fullName: true, phone: true } },
        store: { select: { id: true, name: true } },
      },
    });

    let marked = 0;
    for (const debt of overdueDebts) {
      await this.prisma.debt.update({
        where: { id: debt.id },
        data: {
          status: 'OVERDUE',
          daysOverdue: Math.floor(
            (Date.now() - new Date(debt.dueDate).getTime()) / 86400000,
          ),
        },
      });

      // Publish event to trigger score recalculation
      await this.eventBus.publish(EventType.PAYMENT_MISSED, {
        debtId: debt.id,
        customerId: debt.customer.id,
        storeId: debt.storeId,
        amount: Number(debt.remainingAmount),
      });

      // Invalidate caches
      await Promise.all([
        this.redis.del(`customer:${debt.customer.id}`),
        this.redis.invalidatePattern(`debts:store:${debt.storeId}:*`),
        this.redis.invalidatePattern(`dashboard:${debt.storeId}`),
      ]);

      marked++;
    }

    this.logger.log(`Overdue check complete: ${marked} debts marked`);
    return { marked };
  }

  /** Send reminder SMS to customers with debts due in 1-3 days */
  async runPaymentReminders(): Promise<{ sent: number }> {
    this.logger.log('Running payment reminders...');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const threeDays = new Date();
    threeDays.setDate(threeDays.getDate() + 3);

    const upcomingDebts = await this.prisma.debt.findMany({
      where: {
        status: 'PENDING',
        dueDate: { gte: new Date(), lte: threeDays },
      },
      include: { customer: { select: { id: true, phone: true, fullName: true } } },
    });

    let sent = 0;
    for (const debt of upcomingDebts) {
      const daysLeft = Math.ceil(
        (new Date(debt.dueDate).getTime() - Date.now()) / 86400000,
      );
      // In production: call NotificationService.sendPaymentReminder()
      this.logger.log(
        `Reminder: ${debt.customer.fullName} — ${debt.remainingAmount} Kz due in ${daysLeft}d`,
      );
      sent++;
    }

    return { sent };
  }
}
