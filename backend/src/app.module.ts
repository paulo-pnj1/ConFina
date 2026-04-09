import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { AuthModule } from './modules/auth/auth.module';
import { StoreModule } from './modules/store/store.module';
import { CustomerModule } from './modules/customer/customer.module';
import { DebtModule } from './modules/debt/debt.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ScoreModule } from './modules/score/score.module';
import { InsuranceModule } from './modules/insurance/insurance.module';
import { KixikilaModule } from './modules/kixikila/kixikila.module';
import { LoanModule } from './modules/loan/loan.module';
import { NotificationModule } from './modules/notification/notification.module';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import redisConfig from './config/redis.config';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig, redisConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'long', ttl: 60000, limit: 100 },
    ]),

    // Core infrastructure
    DatabaseModule,
    EventsModule,

    // Feature modules
    AuthModule,
    StoreModule,
    CustomerModule,
    DebtModule,
    PaymentModule,
    ScoreModule,
    InsuranceModule,
    KixikilaModule,
    LoanModule,
    NotificationModule,
  ],
})
export class AppModule {}
