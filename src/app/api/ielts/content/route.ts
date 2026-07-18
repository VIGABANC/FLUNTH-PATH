import { NextRequest, NextResponse } from 'next/server'
import { PHASE8_MOCKS, PHASE8_QUESTION_TYPES, PHASE8_STRATEGY_LESSONS, stripAnswerKeys } from '@/lib/ielts/phase8-content'
import type { IeltsTestType } from '@/lib/ielts/types'

export async function GET(req: NextRequest) {
  const testType = req.nextUrl.searchParams.get('testType') as IeltsTestType | null
  const mocks = PHASE8_MOCKS
    .filter(mock => !testType || mock.testType === testType)
    .map(stripAnswerKeys)
  return NextResponse.json({
    mocks,
    lessons: PHASE8_STRATEGY_LESSONS.filter(lesson => !testType || lesson.testType === 'SHARED' || lesson.testType === testType),
    questionTypes: PHASE8_QUESTION_TYPES,
    unofficialNotice: 'FluentPath is independent and every IELTS result here is an unofficial practice estimate.',
  })
}
