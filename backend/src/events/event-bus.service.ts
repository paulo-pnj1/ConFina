import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

export enum EventType {
  DEBT_CREATED = 'debt_created',
  DEBT_UPDATED = 'debt_updated',
  PAYMENT_MADE = 'payment_made',
  PAYMENT_MISSED = 'payment_missed',
  SCORE_UPDATED = 'score_updated',
  KIXIKILA_DEFAULT = 'kixikila_default',
  KIXIKILA_COMPLETED = 'kixikila_completed',
  LOAN_REPAID = 'loan_repaid',
  LOAN_DEFAULTED = 'loan_defaulted',
  INSURANCE_CLAIMED = 'insurance_claimed',
}

export interface DomainEvent<T = any> {
  type: EventType;
  payload: T;
  timestamp: Date;
  source: string;
}

@Injectable()
export class EventBusService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventBusService.name);
  private connection: any = null;
  private channel: any = null;
  private readonly exchange = 'credito_invisivel';

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect() {
    try {
      const url = this.config.get<string>('RABBITMQ_URL', 'amqp://localhost:5672');
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();
      await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
      this.logger.log('✅ RabbitMQ connected');
    } catch (err) {
      this.logger.warn(`RabbitMQ not available (${err.message}). Events will be logged only.`);
    }
  }

  private async disconnect() {
    try {
      await this.channel?.close();
      await this.connection?.close();
    } catch { }
  }

  async publish<T>(type: EventType, payload: T, source = 'api'): Promise<void> {
    const event: DomainEvent<T> = { type, payload, timestamp: new Date(), source };
    this.logger.debug(`📤 Event: ${type}`);
    if (this.channel) {
      try {
        this.channel.publish(
          this.exchange,
          type,
          Buffer.from(JSON.stringify(event)),
          { persistent: true, contentType: 'application/json' },
        );
      } catch (err) {
        this.logger.error(`Failed to publish event ${type}:`, err);
      }
    }
  }

  async subscribe(
    queue: string,
    routingKey: string,
    handler: (event: DomainEvent) => Promise<void>,
  ): Promise<void> {
    if (!this.channel) return;
    await this.channel.assertQueue(queue, { durable: true });
    await this.channel.bindQueue(queue, this.exchange, routingKey);
    this.channel.consume(queue, async (msg: any) => {
      if (!msg) return;
      try {
        const event = JSON.parse(msg.content.toString()) as DomainEvent;
        await handler(event);
        this.channel.ack(msg);
      } catch (err) {
        this.logger.error(`Handler error for ${routingKey}:`, err);
        this.channel.nack(msg, false, false);
      }
    });
  }
}
