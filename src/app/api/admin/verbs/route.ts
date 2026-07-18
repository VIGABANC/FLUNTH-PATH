import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { requireAdminPermission } from '@/lib/admin/phase10-server'
import { hasPermission } from '@/lib/admin/phase10-policy'

async function requireAdmin() {
  return requireAdminPermission('admin.read')
}

export async function GET(req: NextRequest) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const url = new URL(req.url)
  const search = url.searchParams.get('search') || ''
  const cefrLevel = url.searchParams.get('cefrLevel') || ''
  const contentStatus = url.searchParams.get('contentStatus') || ''
  const regularity = url.searchParams.get('regularity') || ''
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'))
  const pageSize = Math.min(50, Math.max(1, parseInt(url.searchParams.get('pageSize') || '20')))

  const where: any = {}
  if (search) {
    where.base = { contains: search, mode: 'insensitive' }
  }
  if (cefrLevel) where.cefrLevel = cefrLevel
  if (contentStatus) where.contentStatus = contentStatus
  if (regularity) where.regularity = regularity

  const [entries, total] = await Promise.all([
    prisma.verb.findMany({
      where,
      select: {
        id: true,
        base: true,
        slug: true,
        cefrLevel: true,
        regularity: true,
        transitivity: true,
        contentStatus: true,
        thirdPerson: true,
        pastSimple: true,
        pastParticiple: true,
        presentParticiple: true,
        britishIpa: true,
        americanIpa: true,
        updatedAt: true,
      },
      orderBy: [{ contentStatus: 'asc' }, { base: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.verb.count({ where }),
  ])

  return NextResponse.json({ entries, total })
}

const PatchSchema = z.object({
  id: z.string(),
  contentStatus: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']),
})

export async function PATCH(req: NextRequest) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = PatchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  if (parsed.data.contentStatus === 'PUBLISHED' && !hasPermission(user, 'content.publish')) {
    return NextResponse.json({ error: 'Publish requires administrator permission.' }, { status: 403 })
  }
  if (parsed.data.contentStatus === 'ARCHIVED' && !hasPermission(user, 'content.archive')) {
    return NextResponse.json({ error: 'Archive requires administrator permission.' }, { status: 403 })
  }

  const updated = await prisma.verb.update({
    where: { id: parsed.data.id },
    data: { contentStatus: parsed.data.contentStatus },
    select: { id: true, contentStatus: true },
  })

  return NextResponse.json({ updated })
}
