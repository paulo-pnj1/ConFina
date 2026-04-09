import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { EventBusService, EventType, DomainEvent } from '../event-bus.service';

@Injectable()
export class PaymentMadeHandler implements OnModuleInit {
  private readonly logger = new Logger(PaymentMadeHandler.name);
  constructor(private eventBus: EventBusService) {}

  async onModuleInit() {
    await this.eventBus.subscribe(
      'score.payment_made',
      EventType.PAYMENT_MADE,
      this.handle.bind(this),
    );
  }

  async handle(event: DomainEvent) {
    this.logger.log(`Payment made for debt: ${event.payload?.debtId}`);
    // Triggers: score recalc, notification to store
  }
}
