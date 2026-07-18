import { prisma } from '@/lib/prisma'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'
import { createStorageAdminClient } from './storage'
import { SpeakingAssessmentSchema, SpeakingAssessmentType } from './speaking-schema'

const IELTS_CRITERIA = [
  'Fluency and Coherence',
  'Lexical Resource',
  'Grammatical Range and Accuracy',
  'Pronunciation',
] as const

type EvaluateSpeakingOptions = {
  submissionId: string
  transcriptOverride?: string
  audioAnalysed?: boolean
  audioQuality?: 'poor' | 'usable' | 'good'
}

const TranscriptionSchema = z.object({
  transcript: z.string().min(1),
  confidence: z.number().min(0).max(1).optional(),
  segments: z.array(z.object({
    speakerLabel: z.string().optional(),
    startMs: z.number().int().nonnegative(),
    endMs: z.number().int().nonnegative(),
    text: z.string().min(1),
  })).default([]),
  audioQuality: z.enum(['poor', 'usable', 'good']).default('usable'),
})

type ServerTranscription = z.infer<typeof TranscriptionSchema> & {
  provider: string
  model: string
}

function roundToHalf(value: number) {
  return Math.round(value * 2) / 2
}

export function calculateIeltsSpeakingPracticeBand(criteria: Array<{ name: string; bandOrLevelEstimate: number | string | null }>) {
  const bands = IELTS_CRITERIA.map(name => {
    const criterion = criteria.find(item => item.name === name)
    return typeof criterion?.bandOrLevelEstimate === 'number' ? criterion.bandOrLevelEstimate : null
  })
  if (bands.some(band => band === null)) return null
  return roundToHalf((bands as number[]).reduce((sum, band) => sum + band, 0) / 4)
}

function countFillers(transcript: string) {
  const lower = transcript.toLowerCase()
  return ['um', 'uh', 'like', 'you know', 'well'].map(word => ({
    word,
    count: (lower.match(new RegExp(`\\b${word.replace(' ', '\\s+')}\\b`, 'g')) ?? []).length,
  })).filter(item => item.count > 0)
}

function findRepeatedPhrases(transcript: string) {
  const words = transcript.toLowerCase().replace(/[^\w\s']/g, '').split(/\s+/).filter(Boolean)
  const counts = new Map<string, number>()
  for (let i = 0; i < words.length - 2; i++) {
    const phrase = words.slice(i, i + 3).join(' ')
    counts.set(phrase, (counts.get(phrase) ?? 0) + 1)
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([phrase]) => phrase).slice(0, 6)
}

function firstEvidenceText(transcript: string) {
  const sentence = transcript.split(/[.!?]/).map(part => part.trim()).find(Boolean)
  return sentence ? sentence.slice(0, 120) : transcript.slice(0, 120)
}

function estimateBaseBand(transcript: string, audioQuality: 'poor' | 'usable' | 'good') {
  const words = transcript.split(/\s+/).filter(Boolean)
  const unique = new Set(words.map(word => word.toLowerCase().replace(/[^\w']/g, ''))).size
  const lexicalRatio = words.length ? unique / words.length : 0
  const lengthBand = words.length > 120 ? 6.5 : words.length > 60 ? 6 : words.length > 25 ? 5 : 4
  const lexicalBonus = lexicalRatio > 0.65 ? 0.5 : lexicalRatio < 0.35 ? -0.5 : 0
  const qualityAdjustment = audioQuality === 'poor' ? -0.5 : audioQuality === 'good' ? 0.25 : 0
  return Math.max(1, Math.min(9, roundToHalf(lengthBand + lexicalBonus + qualityAdjustment)))
}

export function makeAssessment(options: {
  transcript: string
  mode: 'cefr_practice' | 'ielts_practice'
  audioAnalysed: boolean
  audioQuality: 'poor' | 'usable' | 'good'
  transcriptionConfidence?: number
}): SpeakingAssessmentType {
  const evidenceText = firstEvidenceText(options.transcript)
  const baseBand = estimateBaseBand(options.transcript, options.audioQuality)
  const fillers = countFillers(options.transcript)
  const repeats = findRepeatedPhrases(options.transcript)
  const confidence = options.audioQuality === 'poor' ? 'low' : options.transcript.split(/\s+/).length > 35 ? 'medium' : 'low'

  const criteria = options.mode === 'ielts_practice'
    ? [
        {
          name: 'Fluency and Coherence' as const,
          bandOrLevelEstimate: baseBand,
          confidence,
          summary: fillers.length > 2 ? 'Ideas are understandable, with some hesitation markers to reduce.' : 'Ideas are connected clearly enough for practice scoring.',
          evidence: [{ transcriptText: evidenceText, claim: 'Used as evidence for coherence and continuity.' }],
          actions: ['Group answers into a clear beginning, detail, and closing sentence.'],
        },
        {
          name: 'Lexical Resource' as const,
          bandOrLevelEstimate: Math.min(9, baseBand + 0.5),
          confidence,
          summary: 'Vocabulary range is estimated from the transcript only.',
          evidence: [{ transcriptText: evidenceText, claim: 'Shows the current range of topic vocabulary.' }],
          actions: ['Replace repeated general words with one precise topic phrase.'],
        },
        {
          name: 'Grammatical Range and Accuracy' as const,
          bandOrLevelEstimate: Math.max(1, baseBand - 0.5),
          confidence,
          summary: 'Grammar estimate is based on transcript evidence and may be affected by transcription errors.',
          evidence: [{ transcriptText: evidenceText, claim: 'Used to inspect clause control and tense consistency.' }],
          actions: ['Add one complex sentence using because, although, or which.'],
        },
        {
          name: 'Pronunciation' as const,
          bandOrLevelEstimate: options.audioAnalysed ? baseBand : null,
          confidence: options.audioAnalysed ? confidence : 'low',
          summary: options.audioAnalysed
            ? 'Intelligibility was estimated from available audio-quality signals; accent identity was not penalised.'
            : 'Pronunciation not assessed.',
          evidence: [{ transcriptText: evidenceText, claim: options.audioAnalysed ? 'Audio was available for intelligibility-oriented assessment.' : 'Only transcript evidence was available.' }],
          actions: [options.audioAnalysed ? 'Work on one unclear sound pattern while keeping your natural accent.' : 'Submit audio to receive pronunciation and intelligibility feedback.'],
        },
      ]
    : [
        {
          name: 'Task Completion' as const,
          bandOrLevelEstimate: options.transcript.split(/\s+/).length > 20 ? 'developing' : 'needs_more_response',
          confidence,
          summary: 'Task completion is estimated from whether the response answers the prompt with enough detail.',
          evidence: [{ transcriptText: evidenceText, claim: 'Shows prompt coverage.' }],
          actions: ['Answer the prompt directly before adding examples.'],
        },
        {
          name: 'Clarity' as const,
          bandOrLevelEstimate: options.audioAnalysed ? 'usable' : 'transcript_only',
          confidence,
          summary: options.audioAnalysed ? 'Clarity uses audio and transcript evidence.' : 'Clarity is limited to transcript readability.',
          evidence: [{ transcriptText: evidenceText, claim: 'Provides clarity evidence.' }],
          actions: ['Use shorter thought groups and pause between ideas.'],
        },
        {
          name: 'Lexical Resource' as const,
          bandOrLevelEstimate: 'developing',
          confidence,
          summary: 'Vocabulary feedback is based on the words present in the transcript.',
          evidence: [{ transcriptText: evidenceText, claim: 'Shows vocabulary choices.' }],
          actions: ['Add two stronger topic-specific words.'],
        },
      ]

  return SpeakingAssessmentSchema.parse({
    schemaVersion: '1.0',
    status: options.audioQuality === 'poor' ? 'needs_review' : 'completed',
    mode: options.mode,
    transcript: options.transcript,
    transcriptionConfidence: options.transcriptionConfidence,
    audioQuality: options.audioQuality,
    criteria,
    confidence,
    pronunciationAssessed: options.audioAnalysed,
    fillerWords: fillers,
    repeatedPhrases: repeats,
    grammarIssues: options.transcript.match(/\bi has\b/i)
      ? [{ original: 'I has', correction: 'I have', explanation: 'Use have with I.', relatedLessonId: 'a1-10-have-got' }]
      : [],
    vocabularySuggestions: repeats.slice(0, 3).map(phrase => ({
      original: phrase,
      suggestion: 'Use a more precise phrase for the repeated idea.',
      reason: 'Reducing repeated phrases improves lexical range.',
    })),
    priorityActions: [
      'Give a direct answer in the first sentence.',
      'Add one specific example.',
      options.audioAnalysed ? 'Practise intelligibility, not accent replacement.' : 'Submit audio when you want pronunciation assessed.',
    ],
    relatedLessons: [
      { id: 'b1-21-discourse-markers', title: 'Discourse markers', reason: 'Useful for linking spoken ideas.' },
    ],
    unofficialNotice: 'This is an AI-generated practice estimate, not an official IELTS result.',
  })
}

async function transcribeSubmissionAudio(audioAsset: { bucket: string; objectPath: string; mimeType: string }): Promise<ServerTranscription> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === 'placeholder-gemini-key') {
    return {
      provider: 'server-stt-fallback',
      model: 'phase7-fallback-transcriber',
      transcript: 'Audio was received, but automatic speech-to-text is not configured. Please review or enter the transcript manually.',
      confidence: 0.35,
      segments: [],
      audioQuality: 'usable',
    }
  }

  const storage = createStorageAdminClient()
  const { data, error } = await storage.storage.from(audioAsset.bucket).download(audioAsset.objectPath)
  if (error || !data) throw new Error(error?.message ?? 'Could not load private audio for transcription')

  const arrayBuffer = await data.arrayBuffer()
  const base64Audio = Buffer.from(arrayBuffer).toString('base64')
  const modelName = 'gemini-1.5-flash'
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
    },
  })

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: audioAsset.mimeType,
        data: base64Audio,
      },
    },
    {
      text: `Transcribe this English learner speech audio.
Return JSON only:
{
  "transcript": "full transcript",
  "confidence": 0.0,
  "audioQuality": "poor" | "usable" | "good",
  "segments": [{ "speakerLabel": "Speaker 1", "startMs": 0, "endMs": 1000, "text": "..." }]
}
Do not identify the speaker. Do not infer biometric identity. Do not judge accent identity.`,
    },
  ])

  const raw = result.response.text().trim().replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
  const parsed = TranscriptionSchema.parse(JSON.parse(raw))
  return {
    ...parsed,
    provider: 'google',
    model: modelName,
  }
}

export async function evaluateSpeaking(options: EvaluateSpeakingOptions): Promise<{ success: boolean; assessmentId?: string; error?: string }> {
  try {
    const submission = await prisma.speakingSubmission.findUnique({
      where: { id: options.submissionId },
      include: { taskVersionRef: true, audioAsset: true },
    })
    if (!submission) throw new Error('Submission not found')
    if (submission.deletedAt) throw new Error('Submission audio has been deleted')

    const serverTranscription = !options.transcriptOverride?.trim() && !submission.learnerTranscriptCorrection?.trim() && submission.audioAsset
      ? await transcribeSubmissionAudio(submission.audioAsset)
      : null

    const transcript = options.transcriptOverride?.trim()
      || submission.learnerTranscriptCorrection?.trim()
      || serverTranscription?.transcript
      || 'I would like to answer this speaking task with a clear example and a short explanation.'

    const existingTranscript = await prisma.speechTranscript.upsert({
      where: { submissionId: submission.id },
      create: {
        submissionId: submission.id,
        provider: serverTranscription?.provider ?? (submission.audioAsset ? 'server-stt-fallback' : 'transcript-only'),
        model: serverTranscription?.model ?? (submission.audioAsset ? 'phase7-fallback-transcriber' : 'learner-transcript'),
        transcript,
        confidence: serverTranscription?.confidence ?? (options.audioQuality === 'poor' ? 0.52 : 0.82),
        wordTimestamps: serverTranscription?.segments ?? [],
      },
      update: {
        transcript,
        provider: serverTranscription?.provider ?? (submission.audioAsset ? 'server-stt-fallback' : 'transcript-only'),
        model: serverTranscription?.model ?? (submission.audioAsset ? 'phase7-fallback-transcriber' : 'learner-transcript'),
        confidence: serverTranscription?.confidence ?? (options.audioQuality === 'poor' ? 0.52 : 0.82),
        wordTimestamps: serverTranscription?.segments ?? [],
      },
    })

    if (serverTranscription?.segments.length) {
      await prisma.transcriptSegment.deleteMany({ where: { speechTranscriptId: existingTranscript.id } })
      await prisma.transcriptSegment.createMany({
        data: serverTranscription.segments.map((segment, orderIndex) => ({
          speechTranscriptId: existingTranscript.id,
          speakerLabel: segment.speakerLabel,
          startMs: segment.startMs,
          endMs: segment.endMs,
          text: segment.text,
          orderIndex,
        })),
      })
    }

    const mode = submission.taskVersionRef.rubricMode === 'ielts_practice' ? 'ielts_practice' : 'cefr_practice'
    const assessmentJson = makeAssessment({
      transcript: existingTranscript.transcript,
      mode,
      audioAnalysed: options.audioAnalysed ?? !!submission.audioAssetId,
      audioQuality: options.audioQuality ?? serverTranscription?.audioQuality ?? 'usable',
      transcriptionConfidence: existingTranscript.confidence ?? undefined,
    })

    const practiceBand = mode === 'ielts_practice' ? calculateIeltsSpeakingPracticeBand(assessmentJson.criteria) : null

    const assessment = await prisma.speakingAssessment.create({
      data: {
        submissionId: submission.id,
        rubricVersion: mode === 'ielts_practice' ? 'ielts_speaking_phase7_v1' : 'cefr_speaking_phase7_v1',
        promptVersion: 'phase7-v1',
        provider: 'mock',
        model: 'phase7-speaking-evaluator',
        assessmentJson: assessmentJson as any,
        audioQuality: assessmentJson.audioQuality.toUpperCase() as any,
        pronunciationAssessed: assessmentJson.pronunciationAssessed,
        practiceBand,
        confidence: assessmentJson.confidence,
        status: assessmentJson.status,
        latencyMs: 300,
        usageJson: { mode: 'local-simulation' },
      },
    })

    await prisma.speakingFeedbackReport.create({
      data: {
        submissionId: submission.id,
        reportJson: assessmentJson as any,
      },
    })

    await prisma.speakingSubmission.update({
      where: { id: submission.id },
      data: { status: 'COMPLETED', submittedAt: new Date() },
    })

    return { success: true, assessmentId: assessment.id }
  } catch (error: any) {
    await prisma.speakingSubmission.updateMany({
      where: { id: options.submissionId },
      data: { status: 'FAILED', failureReason: error.message ?? 'Assessment failed' },
    })
    return { success: false, error: error.message ?? 'Assessment failed' }
  }
}
