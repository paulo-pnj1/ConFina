import { Test, TestingModule } from '@nestjs/testing';
import { DebtService } from '../../modules/debt/debt.service';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService } from '../../events/event-bus.service';
import { ScoreService } from '../../modules/score/score.service';
import { NotFoundException } from '@nestjs/common';

const mockPrisma = {
  debt: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    aggregate: jest.fn(),
  },
  customer: { findUnique: jest.fn() },
};

const mockRedis = {
  getJson: jest.fn().mockResolvedValue(null),
  setJson: jest.fn(),
  del: jest.fn(),
  invalidatePattern: jest.fn(),
};

const mockEventBus = { publish: jest.fn().mockResolvedValue(undefined) };
const mockScoreService = { recalculate: jest.fn().mockResolvedValue(undefined) };

describe('DebtService', () => {
  let service: DebtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DebtService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
        { provide: EventBusService, useValue: mockEventBus },
        { provide: ScoreService, useValue: mockScoreService },
      ],
    }).compile();

    service = module.get<DebtService>(DebtService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = {
      customerId: 'cust_1',
      amount: 5000,
      dueDate: '2026-06-01',
    };

    it('should throw NotFoundException for missing customer', async () => {
      mockPrisma.customer.findUnique.mockResolvedValue(null);
      await expect(service.create(dto, 'store_1', 'user_1')).rejects.toThrow(NotFoundException);
    });

    it('should create debt and publish event', async () => {
      mockPrisma.customer.findUnique.mockResolvedValue({
        id: 'cust_1', fullName: 'Manuel', riskScore: { score: 80 },
      });
      mockPrisma.debt.create.mockResolvedValue({
        id: 'debt_1', amount: 5000, remainingAmount: 5000,
        customer: { fullName: 'Manuel', phone: '923456789' },
        store: { name: 'Loja' },
      });

      const result = await service.create(dto, 'store_1', 'user_1');

      expect(result.id).toBe('debt_1');
      expect(mockEventBus.publish).toHaveBeenCalledWith(
        'debt_created',
        expect.objectContaining({ customerId: 'cust_1', amount: 5000 }),
      );
    });

    it('should include risk warning for high-risk customers', async () => {
      mockPrisma.customer.findUnique.mockResolvedValue({
        id: 'cust_1', fullName: 'Pedro', riskScore: { score: 15 },
      });
      mockPrisma.debt.create.mockResolvedValue({
        id: 'debt_2', amount: 5000, remainingAmount: 5000,
        customer: { fullName: 'Pedro', phone: '934567890' },
        store: { name: 'Loja' },
      });

      const result = await service.create(dto, 'store_1', 'user_1');
      expect(result.riskWarning).toBe('HIGH_RISK_CUSTOMER');
    });
  });

  describe('getDashboardStats', () => {
    it('should return cached stats when available', async () => {
      const cached = { totalActive: 10, totalOverdue: 3, totalDefaulted: 1, totalPaid: 20, totalAmountActive: 50000 };
      mockRedis.getJson.mockResolvedValueOnce(cached);

      const result = await service.getDashboardStats('store_1');
      expect(result).toEqual(cached);
      expect(mockPrisma.debt.count).not.toHaveBeenCalled();
    });

    it('should query DB and cache when no cache exists', async () => {
      mockRedis.getJson.mockResolvedValueOnce(null);
      mockPrisma.debt.count.mockResolvedValue(5);
      mockPrisma.debt.aggregate.mockResolvedValue({ _sum: { remainingAmount: '75000' } });

      await service.getDashboardStats('store_1');
      expect(mockRedis.setJson).toHaveBeenCalled();
    });
  });
});
