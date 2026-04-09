import { Injectable, NotFoundException } from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

export class UpdateStoreDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() type?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() neighborhood?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() logoUrl?: string;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class StoreService {
  constructor(private prisma: PrismaService, private redis: RedisService) {}

  async findOne(storeId: string) {
    const cacheKey = `store:${storeId}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
      include: {
        users: { select: { id: true, name: true, role: true, phone: true, isActive: true } },
        _count: { select: { debts: true } },
      },
    });
    if (!store) throw new NotFoundException('Store not found');
    await this.redis.setJson(cacheKey, store, 600);
    return store;
  }

  async update(storeId: string, dto: UpdateStoreDto) {
    const store = await this.prisma.store.update({ where: { id: storeId }, data: dto });
    await this.redis.del(`store:${storeId}`);
    return store;
  }

  async getMetrics(storeId: string) {
    const cacheKey = `store:metrics:${storeId}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const [totalDebts, activeDebts, overdueDebts, totalPayments, customers] = await Promise.all([
      this.prisma.debt.count({ where: { storeId } }),
      this.prisma.debt.count({ where: { storeId, status: 'PENDING' } }),
      this.prisma.debt.count({ where: { storeId, status: 'OVERDUE' } }),
      this.prisma.payment.count({ where: { debt: { storeId } } }),
      this.prisma.customer.count(),
    ]);

    const metrics = { totalDebts, activeDebts, overdueDebts, totalPayments, customers };
    await this.redis.setJson(cacheKey, metrics, 180);
    return metrics;
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@ApiTags('Stores')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Get current store profile' })
  findOne(@CurrentUser('storeId') storeId: string) {
    return this.storeService.findOne(storeId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update store profile' })
  update(@CurrentUser('storeId') storeId: string, @Body() dto: UpdateStoreDto) {
    return this.storeService.update(storeId, dto);
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Store operational metrics' })
  getMetrics(@CurrentUser('storeId') storeId: string) {
    return this.storeService.getMetrics(storeId);
  }
}
