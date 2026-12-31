import 'dotenv/config'
import { PrismaClient, type LeadStatus } from '@prisma/client'

const prisma = new PrismaClient()

type SeedLead = {
  name: string
  email: string
  phone: string
  status: LeadStatus
  followUpDate: Date | null
}

const seedLeads: SeedLead[] = [
  {
    name: 'Priya Nair',
    email: 'priya.nair@gmail.com',
    phone: '+91 98450 12345',
    status: 'New',
    followUpDate: new Date('2027-01-02T10:00:00.000Z'),
  },
  {
    name: 'Arjun Patel',
    email: 'arjun.patel@example.com',
    phone: '+91 98250 23456',
    status: 'Contacted',
    followUpDate: new Date('2026-12-22T10:00:00.000Z'),
  },
  {
    name: 'Meera Iyer',
    email: 'meera.iyer@outlook.com',
    phone: '+91 94440 34567',
    status: 'Won',
    followUpDate: null,
  },
  {
    name: 'Vikram Rao',
    email: 'vikram.rao@gmail.com',
    phone: '+91 99001 45678',
    status: 'Lost',
    followUpDate: null,
  },
  {
    name: 'Ananya Sharma',
    email: 'ananya.sharma@example.com',
    phone: '+91 98111 56789',
    status: 'New',
    followUpDate: new Date('2027-01-06T12:30:00.000Z'),
  },
  {
    name: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@gmail.com',
    phone: '+91 97654 67890',
    status: 'Contacted',
    followUpDate: new Date('2026-12-28T09:00:00.000Z'),
  },
  {
    name: 'Kavya Menon',
    email: 'kavya.menon@outlook.com',
    phone: '+91 98470 78901',
    status: 'New',
    followUpDate: new Date('2027-01-09T15:00:00.000Z'),
  },
  {
    name: 'Siddharth Joshi',
    email: 'siddharth.joshi@example.com',
    phone: '+91 98230 89012',
    status: 'Contacted',
    followUpDate: new Date('2026-12-26T11:00:00.000Z'),
  },
  {
    name: 'Neha Kulkarni',
    email: 'neha.kulkarni@gmail.com',
    phone: '+91 98900 90123',
    status: 'Won',
    followUpDate: new Date('2026-12-20T09:00:00.000Z'),
  },
  {
    name: 'Devansh Kapoor',
    email: 'devansh.kapoor@outlook.com',
    phone: '+91 98105 01234',
    status: 'Lost',
    followUpDate: null,
  },
]

const seedEmails = seedLeads.map((lead) => lead.email.toLowerCase())
const seedNames = seedLeads.map((lead) => lead.name.toLowerCase())

async function main() {
  const existing = await prisma.lead.findMany({
    where: {
      OR: [
        { email: { in: seedEmails, mode: 'insensitive' } },
        { name: { in: seedNames, mode: 'insensitive' } },
      ],
    },
    select: { id: true, name: true, email: true },
  })

  const existingEmails = new Set(existing.map((lead) => lead.email?.toLowerCase()))
  const nameCollision = existing.find((lead) => !existingEmails.has(lead.email?.toLowerCase()))
  if (nameCollision) {
    throw new Error(
      `Cannot seed: existing lead "${nameCollision.name}" uses a seed name with a different email.`,
    )
  }

  const toInsert = seedLeads.filter((lead) => !existingEmails.has(lead.email.toLowerCase()))
  if (toInsert.length > 0) {
    await prisma.lead.createMany({ data: toInsert, skipDuplicates: true })
  }

  const seeded = await prisma.lead.findMany({
    where: { email: { in: seedEmails, mode: 'insensitive' } },
    orderBy: { name: 'asc' },
  })
  const total = await prisma.lead.count()

  console.log(`Inserted: ${toInsert.length}`)
  console.log(`Seed records present: ${seeded.length} / ${seedLeads.length}`)
  console.log(`Total leads: ${total}`)
  if (seeded.length !== seedLeads.length) {
    throw new Error('Seed verification failed: expected exactly 10 seed records')
  }
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
