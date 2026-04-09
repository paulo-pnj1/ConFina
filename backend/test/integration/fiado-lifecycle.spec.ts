import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/database/prisma.service';

/**
 * Integration test: full fiado lifecycle
 * Register → Create Customer → Create Debt → Register Payment → Verify Score Updated
 */
describe('Fiado Lifecycle (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let customerId: string;
  let debtId: string;

  const testPhone = `9${Math.floor(Math.random() * 90000000 + 10000000)}`;
  const custPhone = `9${Math.floor(Math.random() * 90000000 + 10000000)}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api/v1');
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('Step 1: Register store + owner', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        name: 'Dono Teste',
        phone: testPhone,
        password: 'Test@1234',
        storeName: 'Loja Integração',
        storeType: 'mercearia',
        neighborhood: 'Rangel',
      })
      .expect(201);

    accessToken = res.body.data.accessToken;
    expect(accessToken).toBeDefined();
  });

  it('Step 2: Create customer', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        fullName: 'Manuel Teste',
        phone: custPhone,
        neighborhood: 'Viana',
      })
      .expect(201);

    customerId = res.body.data.id;
    expect(customerId).toBeDefined();
    expect(res.body.data.fullName).toBe('Manuel Teste');
  });

  it('Step 3: Verify initial score was created', async () => {
    const score = await prisma.riskScore.findUnique({ where: { customerId } });
    expect(score).not.toBeNull();
    expect(score?.score).toBe(50); // default score
  });

  it('Step 4: Create debt (fiado)', async () => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    const res = await request(app.getHttpServer())
      .post('/api/v1/debts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        customerId,
        amount: 5000,
        dueDate: dueDate.toISOString().split('T')[0],
        description: 'Alimentação',
      })
      .expect(201);

    debtId = res.body.data.id;
    expect(debtId).toBeDefined();
    expect(Number(res.body.data.amount)).toBe(5000);
    expect(res.body.data.status).toBe('PENDING');
  });

  it('Step 5: Register full payment', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/payments')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        debtId,
        amount: 5000,
        method: 'cash',
      })
      .expect(201);

    expect(res.body.data.isFullyPaid).toBe(true);
    expect(res.body.data.remainingAmount).toBe(0);
  });

  it('Step 6: Verify debt is marked as PAID', async () => {
    const debt = await prisma.debt.findUnique({ where: { id: debtId } });
    expect(debt?.status).toBe('PAID');
    expect(debt?.paidAt).not.toBeNull();
  });

  it('Step 7: Get dashboard stats', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/debts/dashboard/stats')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data).toHaveProperty('totalActive');
    expect(res.body.data).toHaveProperty('totalPaid');
    expect(res.body.data.totalPaid).toBeGreaterThanOrEqual(1);
  });

  it('Step 8: Network search finds customer', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/customers/network/search?q=Manuel Teste`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(res.body.data)).toBe(true);
    const found = res.body.data.find((c: any) => c.id === customerId);
    expect(found).toBeDefined();
    expect(found.networkDebtCount).toBeGreaterThanOrEqual(0);
  });
});
