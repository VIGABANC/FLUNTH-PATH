import { PrismaClient } from '@prisma/client'
import { seedPhase6 } from './phase6-seed'

const prisma = new PrismaClient()

seedPhase6(prisma)
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
