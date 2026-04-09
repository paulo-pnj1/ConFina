import { Module, Global } from '@nestjs/common';
import { EventBusService } from './event-bus.service';
import { DebtCreatedHandler } from './handlers/debt-created.handler';
import { PaymentMadeHandler } from './handlers/payment-made.handler';
import { ScoreUpdatedHandler } from './handlers/score-updated.handler';

@Global()
@Module({
  providers: [
    EventBusService,
    DebtCreatedHandler,
    PaymentMadeHandler,
    ScoreUpdatedHandler,
  ],
  exports: [EventBusService],
})
export class EventsModule {}
