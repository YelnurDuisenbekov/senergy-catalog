import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { syncLeadProposal } from '../src/lib/leadProposal.js';
import { seedProductCatalog } from './seedCatalog.js';

const prisma = new PrismaClient();

async function createUser({ login, password, fullName, role, phone, extraPerms = [] }) {
  return prisma.user.create({
    data: {
      login,
      email: `${login}@senergy.kz`,
      passwordHash: await bcrypt.hash(password, 10),
      fullName,
      phone,
      role,
      permissions: extraPerms.length
        ? { create: extraPerms.map((key) => ({ key })) }
        : undefined,
    },
  });
}

async function main() {
  await prisma.leadProposalItem.deleteMany();
  await prisma.proposalCostLine.deleteMany();
  await prisma.userPermission.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.projectMaterial.deleteMany();
  await prisma.dealKitItem.deleteMany();
  await prisma.stockItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.project.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.user.deleteMany();

  const admin = await createUser({
    login: 'admin',
    password: 'admin123',
    fullName: 'Администратор',
    role: 'ADMIN',
    phone: '+7 700 000 0001',
    extraPerms: ['users.delete', 'users.permissions'],
  });

  const manager = await createUser({
    login: 'menedzher1',
    password: 'menedzher123',
    fullName: 'Менеджер Senergy',
    role: 'MANAGER',
    phone: '+7 700 000 0010',
  });

  await seedProductCatalog(prisma);

  const leads = [
    { fullName: 'Ерлан Беков', phone: '+7 777 123 4567', city: 'Шымкент', objectType: 'OFFICE', systemType: 'ON_GRID', capacityKw: 10, source: 'Сайт', status: 'QUALIFIED', assigneeId: manager.id },
    { fullName: 'Асель Нурланова', phone: '+7 701 555 8899', city: 'Алматы', objectType: 'HOUSE', systemType: 'HYBRID', capacityKw: 5, source: 'senergy-catalog', status: 'NEW' },
  ];

  for (const data of leads) {
    const lead = await prisma.lead.create({ data });
    if (lead.capacityKw) await syncLeadProposal(prisma, lead, { force: true });
  }

  console.log('seed OK — admin/admin123, menedzher1/menedzher123,', leads.length, 'leads');
  console.log('admin id:', admin.id);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
