import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { EventBusService, EventType, DomainEvent } from '../event-bus.service';

@Injectable()
export class DebtCreatedHandler implements OnModuleInit {
  private readonly logger = new Logger(DebtCreatedHandler.name);

  constructor(private eventBus: EventBusService) {}

  async onModuleInit() {
    await this.eventBus.subscribe(
      'score.debt_created',
      EventType.DEBT_CREATED,
      this.handle.bind(this),
    );
  }

  async handle(event: DomainEvent) {
    this.logger.log(`Handling debt_created for customer: ${event.payload?.customerId}`);
    // Score engine recalculation is triggered here
    // In production: call ScoreService.recalculate(customerId)
  }
}
