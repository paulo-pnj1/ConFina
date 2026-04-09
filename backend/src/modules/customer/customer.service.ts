import {
  Injectable, NotFoundException, ConflictException, Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CreateCustomerDto, UpdateCustomerDto, CustomerQueryDto } from './dto/customer.dto';

@Injectable()
export class CustomerService {
  private readonly logger = new Logger(CustomerService.name);
  private readonly CACHE_TTL = 300;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(dto: CreateCustomerDto, storeId: string) {
    const existing = await this.prisma.customer.findUnique({ where: { phone: dto.phone } });
    if (existing) throw new ConflictException('Customer with this phone already exists');

    const customer = await this.prisma.customer.create({
      data: { ...dto, city: dto.city || 'Luanda' },
    });

    // Create initial risk score
    await this.prisma.riskScore.create({
      data: { customerId: customer.id, score: 50 },
    });

    this.logger.log(`Customer created: ${customer.fullName} (${customer.phone})`);
    return customer;
  }

  async findAll(storeId: string, query: CustomerQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
        { globalId: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.neighborhood) where.neighborhood = query.neighborhood;
    if (query.riskLevel) where.riskScore = { riskLevel: query.riskLevel };

    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        include: {
          riskScore: { select: { score: true, riskLevel: true } },
          debts: {
            where: { status: { in: ['PENDING', 'OVERDUE', 'DEFAULTED'] } },
            select: { amount: true, status: true },
          },
        },
        orderBy: { fullName: 'asc' },
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const cacheKey = `customer:${id}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        riskScore: {
          include: {
            scoreHistory: { orderBy: { createdAt: 'desc' }, take: 10 },
          },
        },
        debts: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: { store: { select: { name: true } }, payments: true },
        },
        loans: { orderBy: { createdAt: 'desc' }, take: 5 },
        kixikilaMembers: {
          include: { group: { select: { name: true, status: true } } },
        },
      },
    });

    if (!customer) throw new NotFoundException('Customer not found');

    await this.redis.setJson(cacheKey, customer, this.CACHE_TTL);
    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    await this.findOne(id);
    const customer = await this.prisma.customer.update({ where: { id }, data: dto });
    await this.redis.del(`customer:${id}`);
    return customer;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.customer.delete({ where: { id } });
    await this.redis.del(`customer:${id}`);
    return { message: 'Customer deleted' };
  }

  // ── Network search: find customer across ALL stores ──────────────────────────
  async networkSearch(query: string) {
    const customers = await this.prisma.customer.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query } },
          { globalId: query },
        ],
      },
      include: {
        riskScore: true,
        debts: {
          where: { status: { in: ['PENDING', 'OVERDUE', 'DEFAULTED'] } },
          include: { store: { select: { id: true, name: true, neighborhood: true } } },
        },
      },
      take: 10,
    });

    return customers.map((c) => ({
      ...c,
      networkDebtCount: c.debts.length,
      networkTotalDebt: c.debts.reduce((sum, d) => sum + Number(d.amount), 0),
      storesWithDebt: [...new Set(c.debts.map((d) => d.store.name))],
    }));
  }

  async getStats(storeId: string) {
    const cacheKey = `customer-stats:${storeId}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const [total, byRisk] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.riskScore.groupBy({
        by: ['riskLevel'],
        _count: { riskLevel: true },
      }),
    ]);

    const stats = { total, byRisk };
    await this.redis.setJson(cacheKey, stats, 120);
    return stats;
  }
}
