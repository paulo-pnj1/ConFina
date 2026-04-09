import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService, CreatePaymentDto } from './payment.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

@ApiTags('Payments')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @ApiOperation({ summary: 'Register a payment for a debt' })
  create(@Body() dto: CreatePaymentDto, @CurrentUser('sub') userId: string) {
    return this.paymentService.create(dto, userId);
  }

  @Get('debt/:debtId')
  @ApiOperation({ summary: 'Get all payments for a debt' })
  findByDebt(@Param('debtId') debtId: string) {
    return this.paymentService.findByDebt(debtId);
  }

  @Get('store')
  @ApiOperation({ summary: 'Get all payments for this store' })
  findByStore(
    @CurrentUser('storeId') storeId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.paymentService.findByStore(storeId, page, limit);
  }
}
