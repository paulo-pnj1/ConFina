import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DebtService } from './debt.service';
import { CreateDebtDto, UpdateDebtDto, DebtQueryDto } from './dto/debt.dto';
import { JwtAuthGuard, CurrentUser } from '../../guards';

@ApiTags('Debts')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('debts')
export class DebtController {
  constructor(private readonly debtService: DebtService) {}

  @Post()
  @ApiOperation({ summary: 'Register new fiado (credit)' })
  create(
    @Body() dto: CreateDebtDto,
    @CurrentUser('storeId') storeId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.debtService.create(dto, storeId, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all debts for this store' })
  findAll(@CurrentUser('storeId') storeId: string, @Query() query: DebtQueryDto) {
    return this.debtService.findAll(storeId, query);
  }

  @Get('dashboard/stats')
  @ApiOperation({ summary: 'Dashboard statistics - totals and counts' })
  getDashboardStats(@CurrentUser('storeId') storeId: string) {
    return this.debtService.getDashboardStats(storeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get debt detail with payment history' })
  findOne(@Param('id') id: string) {
    return this.debtService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update debt' })
  update(@Param('id') id: string, @Body() dto: UpdateDebtDto) {
    return this.debtService.update(id, dto);
  }
}
