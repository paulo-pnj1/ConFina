import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../../modules/auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  store: { create: jest.fn() },
  refreshToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
  },
};

const mockJwt = { signAsync: jest.fn().mockResolvedValue('mock_token') };
const mockConfig = { get: jest.fn().mockReturnValue('mock_value') };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should throw ConflictException if phone already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });
      await expect(
        service.register({
          name: 'Test', phone: '923000001', password: 'Pass@123',
          storeName: 'Loja', storeType: 'mercearia', neighborhood: 'Rangel',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should create store and user on successful registration', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.store.create.mockResolvedValue({ id: 'store_1', name: 'Loja Test' });
      mockPrisma.user.create.mockResolvedValue({
        id: 'user_1', name: 'Test', phone: '923000001',
        role: 'OWNER', storeId: 'store_1', store: { id: 'store_1', name: 'Loja Test' },
      });
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await service.register({
        name: 'Test', phone: '923000001', password: 'Pass@123',
        storeName: 'Loja Test', storeType: 'mercearia', neighborhood: 'Rangel',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('user');
      expect(mockPrisma.store.create).toHaveBeenCalledTimes(1);
      expect(mockPrisma.user.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('logout', () => {
    it('should delete all refresh tokens for user', async () => {
      mockPrisma.refreshToken.deleteMany.mockResolvedValue({ count: 2 });
      const result = await service.logout('user_1');
      expect(mockPrisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user_1' } });
      expect(result.message).toBe('Logged out successfully');
    });
  });
});
