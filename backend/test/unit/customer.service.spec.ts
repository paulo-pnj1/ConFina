import { Test, TestingModule } from '@nestjs/testing';
import { CustomerService } from '../../modules/customer/customer.service';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

const mockPrisma = {
  customer: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  riskScore: {
    create: jest.fn(),
    findMany: jest.fn(),
    groupBy: jest.fn(),
  },
};

const mockRedis = {
  get: jest.fn().mockResolvedValue(null),
  set: jest.fn().mockResolvedValue(undefined),
  del: jest.fn().mockResolvedValue(undefined),
  getJson: jest.fn().mockResolvedValue(null),
  setJson: jest.fn().mockResolvedValue(undefined),
  getCachedScore: jest.fn().mockResolvedValue(null),
  invalidatePattern: jest.fn().mockResolvedValue(undefined),
};

describe('CustomerService', () => {
  let service: CustomerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
      ],
    }).compile();

    service = module.get<CustomerService>(CustomerService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = {
      fullName: 'Manuel Kinjango',
      phone: '923456789',
      neighborhood: 'Rangel',
    };

    it('should throw ConflictException for duplicate phone', async () => {
      mockPrisma.customer.findUnique.mockResolvedValue({ id: 'existing' });
      await expect(service.create(dto, 'store_1')).rejects.toThrow(ConflictException);
    });

    it('should create customer and initial risk score', async () => {
      mockPrisma.customer.findUnique.mockResolvedValue(null);
      mockPrisma.customer.create.mockResolvedValue({ id: 'cust_1', ...dto });
      mockPrisma.riskScore.create.mockResolvedValue({ id: 'score_1', score: 50 });

      const result = await service.create(dto, 'store_1');

      expect(result.id).toBe('cust_1');
      expect(mockPrisma.riskScore.create).toHaveBeenCalledWith({
        data: { customerId: 'cust_1', score: 50 },
      });
    });
  });

  describe('findOne', () => {
    it('should return cached result from Redis', async () => {
      const cached = { id: 'cust_1', fullName: 'Manuel' };
      mockRedis.getJson.mockResolvedValueOnce(cached);

      const result = await service.findOne('cust_1');
      expect(result).toEqual(cached);
      expect(mockPrisma.customer.findUnique).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException for missing customer', async () => {
      mockRedis.getJson.mockResolvedValueOnce(null);
      mockPrisma.customer.findUnique.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should fetch from DB and cache result', async () => {
      const customer = { id: 'cust_1', fullName: 'Manuel', riskScore: null, debts: [], loans: [], kixikilaMembers: [] };
      mockRedis.getJson.mockResolvedValueOnce(null);
      mockPrisma.customer.findUnique.mockResolvedValue(customer);

      const result = await service.findOne('cust_1');

      expect(result.id).toBe('cust_1');
      expect(mockRedis.setJson).toHaveBeenCalledWith('customer:cust_1', customer, 300);
    });
  });

  describe('networkSearch', () => {
    it('should return customers with network debt aggregation', async () => {
      const customers = [
        {
          id: 'c1', fullName: 'Pedro Santos', phone: '934567890',
          riskScore: { score: 21, riskLevel: 'HIGH' },
          debts: [
            { amount: '10000', status: 'OVERDUE', store: { id: 's1', name: 'Loja A', neighborhood: 'Rangel' } },
            { amount: '12000', status: 'DEFAULTED', store: { id: 's2', name: 'Loja B', neighborhood: 'Viana' } },
          ],
        },
      ];
      mockPrisma.customer.findMany.mockResolvedValue(customers);

      const results = await service.networkSearch('Pedro');

      expect(results[0].networkDebtCount).toBe(2);
      expect(results[0].networkTotalDebt).toBe(22000);
      expect(results[0].storesWithDebt).toContain('Loja A');
      expect(results[0].storesWithDebt).toContain('Loja B');
    });
  });
});
