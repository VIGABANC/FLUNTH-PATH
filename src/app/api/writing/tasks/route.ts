import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const testType = searchParams.get('testType')

    const where: any = { status: 'PUBLISHED' }
    if (testType) {
      where.testType = testType
    }

    const tasks = await prisma.writingTask.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        testType: true,
        taskNumber: true,
        taskFamily: true,
        minimumWords: true,
        recommendedMinutes: true,
      }
    })

    return NextResponse.json({ tasks })
  } catch (error: any) {
    console.error('Writing tasks fetch error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
