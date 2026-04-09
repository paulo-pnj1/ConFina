import { Test, TestingModule } from '@nestjs/testing';
import { PaymentService } from '../../modules/payment/payment.service';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EventBusService } from '../../events/event-bus.service';
import { ScoreService } from '../../modules/score/score.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockPrisma = {
  debt: { findUnique: jest.fn(), update: jest.fn() },
  payment: { create: jest.fn(), findMany: jest.fn(), count: jest.fn() },
  riskScore: { update: jest.fn() },
};

const mockRedis = { del: jest.fn(), invalidatePattern: jest.fn() };
const mockEventBus = { publish: jest.fn().mockResolvedValue(undefined) };
const mockScoreService = { recalculate: jest.fn().mockResolvedValue(undefined) };

describe('PaymentService', () => {
  let service: PaymentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
        { provide: EventBusService, useValue: mockEventBus },
        { provide: ScoreService, useValue: mockScoreService },
      ],
    }).compile();
    service = module.get<PaymentService>(PaymentService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = { debtId: 'debt_1', amount: 5000, method: 'cash' };

    it('should throw NotFoundException for missing debt', async () => {
      mockPrisma.debt.findUnique.mockResolvedValue(null);
      await expect(service.create(dto, 'user_1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for already-paid debt', async () => {
      mockPrisma.debt.findUnique.mockResolvedValue({ status: 'PAID' });
      await expect(service.create(dto, 'user_1')).rejects.toThrow(BadRequestException);
    });

    it('should create payment and mark debt as PAID when fully paid', async () => {
      mockPrisma.debt.findUnique.mockResolvedValue({
        id: 'debt_1', status: 'PENDING', remainingAmount: '5000',
        customerId: 'cust_1', storeId: 'store_1',
        paidInstallments: 0, customer: { id: 'cust_1' },
      });
      mockPrisma.payment.create.mockResolvedValue({ id: 'pay_1', amount: 5000 });
      mockPrisma.debt.update.mockResolvedValue({ id: 'debt_1', status: 'PAID' });
      mockPrisma.riskScore.update.mockResolvedValue({});

      const result = await service.create(dto, 'user_1');

      expect(result.isFullyPaid).toBe(true);
      expect(result.remainingAmount).toBe(0);
      expect(mockPrisma.debt.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'debt_1' }, data: expect.objectContaining({ status: 'PAID' }) })
      );
    });

    it('should create partial payment correctly', async () => {
      mockPrisma.debt.findUnique.mockResolvedValue({
        id: 'debt_1', status: 'PENDING', remainingAmount: '10000',
        customerId: 'cust_1', storeId: 'store_1',
        paidInstallments: 0, customer: { id: 'cust_1' },
      });
      mockPrisma.payment.create.mockResolvedValue({ id: 'pay_1', amount: 5000 });
      mockPrisma.debt.update.mockResolvedValue({ id: 'debt_1', status: 'PENDING' });
      mockPrisma.riskScore.update.mockResolvedValue({});

      const result = await service.create(dto, 'user_1');

      expect(result.isFullyPaid).toBe(false);
      expect(result.remainingAmount).toBe(5000);
    });
  });
});
