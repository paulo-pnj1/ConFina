import { PrismaClient, UserRole, DebtStatus, RiskLevel } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create store
  const store = await prisma.store.upsert({
    where: { id: 'store-seed-001' },
    update: {},
    create: {
      id: 'store-seed-001',
      name: 'Mercearia São João',
      type: 'mercearia',
      neighborhood: 'Rangel',
      city: 'Luanda',
      phone: '923000001',
      isVerified: true,
    },
  });

  console.log(`✅ Store created: ${store.name}`);

  // Create owner user
  const passwordHash = await argon2.hash('Admin@123');
  const owner = await prisma.user.upsert({
    where: { phone: '923000000' },
    update: {},
    create: {
      name: 'João Silva',
      phone: '923000000',
      passwordHash,
      role: UserRole.OWNER,
      storeId: store.id,
    },
  });

  console.log(`✅ Owner created: ${owner.name}`);

  // Create customers
  const customersData = [
    { fullName: 'Manuel Kinjango', phone: '923456789', neighborhood: 'Rangel', score: 82, risk: RiskLevel.TRUSTED },
    { fullName: 'Ana Joaquim', phone: '912345678', neighborhood: 'Viana', score: 55, risk: RiskLevel.MEDIUM },
    { fullName: 'Pedro Santos', phone: '934567890', neighborhood: 'Cazenga', score: 21, risk: RiskLevel.HIGH },
    { fullName: 'Rosa Mendes', phone: '945678901', neighborhood: 'Sambizanga', score: 60, risk: RiskLevel.MEDIUM },
    { fullName: 'Carlos Figueiredo', phone: '956789012', neighborhood: 'Miramar', score: 91, risk: RiskLevel.TRUSTED },
  ];

  for (const data of customersData) {
    const customer = await prisma.customer.upsert({
      where: { phone: data.phone },
      update: {},
      create: {
        fullName: data.fullName,
        phone: data.phone,
        neighborhood: data.neighborhood,
      },
    });

    await prisma.riskScore.upsert({
      where: { customerId: customer.id },
      update: { score: data.score, riskLevel: data.risk },
      create: {
        customerId: customer.id,
        score: data.score,
        riskLevel: data.risk,
        totalDebts: Math.floor(Math.random() * 10) + 2,
        totalPaid: Math.floor(Math.random() * 8) + 1,
      },
    });

    console.log(`✅ Customer seeded: ${data.fullName} (score: ${data.score})`);
  }

  console.log('🎉 Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
