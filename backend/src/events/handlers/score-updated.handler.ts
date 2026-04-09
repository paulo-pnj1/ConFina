import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { EventBusService, EventType, DomainEvent } from '../event-bus.service';

@Injectable()
export class ScoreUpdatedHandler implements OnModuleInit {
  private readonly logger = new Logger(ScoreUpdatedHandler.name);
  constructor(private eventBus: EventBusService) {}

  async onModuleInit() {
    await this.eventBus.subscribe(
      'notify.score_updated',
      EventType.SCORE_UPDATED,
      this.handle.bind(this),
    );
  }

  async handle(event: DomainEvent) {
    const { customerId, newScore, oldScore, delta } = event.payload;
    this.logger.log(`Score updated: customer=${customerId} ${oldScore}→${newScore} (${delta > 0 ? '+' : ''}${delta})`);
    // If score drops sharply: send alert to all stores that have active debts with this customer
  }
}
