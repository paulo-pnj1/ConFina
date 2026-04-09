import { Module } from '@nestjs/common';
import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { Injectable, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

// ── DTOs ─────────────────────────────────────────────────────────────────────
export class SendNotificationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() customerId?: string;
  @ApiProperty({ enum: ['SMS', 'WHATSAPP', 'EMAIL', 'PUSH'] })
  @IsEnum(['SMS', 'WHATSAPP', 'EMAIL', 'PUSH']) channel: string;
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() message: string;
}

// ── SMS Channel ───────────────────────────────────────────────────────────────
@Injectable()
export class SmsChannel {
  private readonly logger = new Logger(SmsChannel.name);
  constructor(private config: ConfigService) {}

  async send(phone: string, message: string): Promise<boolean> {
    // Production: integrate with Angola Telecom / Unitel SMS API
    this.logger.log(`[SMS] → ${phone}: ${message.substring(0, 50)}...`);
    // TODO: implement real SMS provider
    // const response = await fetch(this.config.get('SMS_API_URL'), { ... });
    return true;
  }
}

// ── WhatsApp Channel ──────────────────────────────────────────────────────────
@Injectable()
export class WhatsAppChannel {
  private readonly logger = new Logger(WhatsAppChannel.name);
  constructor(private config: ConfigService) {}

  async send(phone: string, message: string): Promise<boolean> {
    this.logger.log(`[WhatsApp] → ${phone}: ${message.substring(0, 50)}...`);
    // TODO: integrate with WhatsApp Business API
    return true;
  }
}

// ── Notification Service ──────────────────────────────────────────────────────
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private prisma: PrismaService,
    private sms: SmsChannel,
    private whatsapp: WhatsAppChannel,
  ) {}

  async send(dto: SendNotificationDto) {
    // Persist notification
    const notification = await this.prisma.notification.create({
      data: {
        customerId: dto.customerId || null,
        channel: dto.channel as any,
        title: dto.title,
        message: dto.message,
      },
    });

    // Dispatch to channel
    if (dto.customerId) {
      const customer = await this.prisma.customer.findUnique({
        where: { id: dto.customerId },
        select: { phone: true },
      });

      if (customer) {
        let sent = false;
        if (dto.channel === 'SMS') {
          sent = await this.sms.send(customer.phone, dto.message);
        } else if (dto.channel === 'WHATSAPP') {
          sent = await this.whatsapp.send(customer.phone, dto.message);
        }

        if (sent) {
          await this.prisma.notification.update({
            where: { id: notification.id },
            data: { sentAt: new Date() },
          });
        }
      }
    }

    return notification;
  }

  // ── Alert templates ───────────────────────────────────────────────────────
  async sendOverdueAlert(customerId: string, debtAmount: number, daysOverdue: number) {
    return this.send({
      customerId,
      channel: 'SMS',
      title: 'Pagamento em atraso',
      message: `Olá! Tem uma dívida de ${debtAmount.toLocaleString('pt-AO')} Kz com ${daysOverdue} dias de atraso. Por favor regularize a situação. Crédito Invisível.`,
    });
  }

  async sendPaymentReminder(customerId: string, debtAmount: number, daysUntilDue: number) {
    return this.send({
      customerId,
      channel: 'SMS',
      title: 'Lembrete de pagamento',
      message: `Lembrete: tem um pagamento de ${debtAmount.toLocaleString('pt-AO')} Kz a vencer em ${daysUntilDue} dia(s). Crédito Invisível.`,
    });
  }

  async sendHighRiskAlert(storeId: string, customerName: string, score: number) {
    this.logger.warn(`⚠️ High risk customer "${customerName}" (score: ${score}) at store ${storeId}`);
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        skip, take: limit,
        include: { customer: { select: { fullName: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count(),
    ]);
    return { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async markRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@ApiTags('Notifications')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationController {
  constructor(private readonly service: NotificationService) {}

  @Post()
  @ApiOperation({ summary: 'Send a notification to a customer' })
  send(@Body() dto: SendNotificationDto) { return this.service.send(dto); }

  @Get()
  @ApiOperation({ summary: 'List all notifications' })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.findAll(page, limit);
  }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  controllers: [NotificationController],
  providers: [NotificationService, SmsChannel, WhatsAppChannel],
  exports: [NotificationService],
})
export class NotificationModule {}
