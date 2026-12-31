import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const count = await prisma.lead.count()
  if (count > 0) {
    console.log(`Seed skipped: ${count} lead(s) already exist.`)
    return
  }

  await prisma.lead.createMany({
    data: [
      {
        name: 'Asha Mehta',
        email: 'asha.mehta@example.com',
        phone: '+91 98765 43210',
        status: 'New',
        followUpDate: new Date('2026-01-02T09:30:00.000Z'),
      },
      {
        name: 'Rohan Kulkarni',
        email: 'rohan.k@example.com',
        phone: '+91 91234 56789',
        status: 'Contacted',
        followUpDate: new Date('2026-01-03T14:00:00.000Z'),
      },
      {
        name: 'Neha Sharma',
        email: 'neha.sharma@example.com',
        phone: '+91 99887 76655',
        status: 'Won',
        followUpDate: null,
      },
    ],
  })

  console.log('Seeded 3 sample leads.')
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
