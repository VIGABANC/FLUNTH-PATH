import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

async function main() {
  const { importPhase11OfficialCatalogue } = await import('../../../src/lib/ielts/phase11-catalog')
  const { prisma } = await import('../../../src/lib/prisma')
  const counts = await importPhase11OfficialCatalogue()
  console.log(JSON.stringify({ status: 'ok', counts }, null, 2))
  await prisma.$disconnect()
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
