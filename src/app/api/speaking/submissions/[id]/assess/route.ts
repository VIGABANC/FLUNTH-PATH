import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { evaluateSpeaking } from '@/lib/speaking/speaking-evaluator'

const AssessSchema = z.object({
  transcriptOverride: z.string().min(1).max(12000).optional(),
  audioAnalysed: z.boolean().optional(),
  audioQuality: z.enum(['poor', 'usable', 'good']).optional(),
})

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { id } = await params
    const body = AssessSchema.parse(await req.json().catch(() => ({})))
    const submission = await prisma.speakingSubmission.findFirst({
      where: { id, userId: user.id },
    })
    if (!submission) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    if (!body.transcriptOverride && !submission.audioAssetId) {
      return NextResponse.json({ error: 'Upload audio or provide a transcript before assessment' }, { status: 400 })
    }

    await prisma.speakingSubmission.update({
      where: { id },
      data: { status: 'ASSESSING', learnerTranscriptCorrection: body.transcriptOverride },
    })

    const result = await evaluateSpeaking({
      submissionId: id,
      transcriptOverride: body.transcriptOverride,
      audioAnalysed: Boolean(submission.audioAssetId),
      audioQuality: submission.audioAssetId ? (body.audioQuality ?? 'usable') : 'usable',
    })
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 500 })

    const assessment = await prisma.speakingAssessment.findUnique({
      where: { id: result.assessmentId },
    })
    return NextResponse.json({ assessment })
  } catch (error: any) {
    console.error('[speaking/assess]', error)
    return NextResponse.json({ error: error.message ?? 'Assessment failed' }, { status: 500 })
  }
}
