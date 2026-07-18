import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

async function main() {
  const { importPhase11GeneratedContent } = await import('../../../src/lib/ielts/phase11-content-import')
  const { prisma } = await import('../../../src/lib/prisma')
  const counts = await importPhase11GeneratedContent()
  console.log(JSON.stringify({ status: 'ok', counts }, null, 2))
  await prisma.$disconnect()
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
