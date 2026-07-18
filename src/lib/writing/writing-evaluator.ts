import { GoogleGenerativeAI } from '@google/generative-ai'

import prisma from '@/lib/prisma'
import {
  criterionNamesForTask,
  runWritingPreflight,
  validateWritingAssessment,
  type WritingTaskLike,
} from './writing-pipeline'
import { WritingAssessmentSchema, type WritingAssessmentType } from './writing-schema'

export interface EvaluationOptions {
  submissionId: string
  modelName?: string
}

type EvaluationContext = {
  task: WritingTaskLike
  submission: {
    id: string
    submissionHash: string
    plainTextSnapshot: string
  }
  preflight: ReturnType<typeof runWritingPreflight>
}

const DEFAULT_MODEL = 'gemini-1.5-pro'

export async function evaluateWriting(options: EvaluationOptions): Promise<{ success: boolean; assessmentId?: string; error?: string }> {
  try {
    const submission = await prisma.writingSubmission.findUnique({
      where: { id: options.submissionId },
      include: { task: true },
    })

    if (!submission) throw new Error(`Submission ${options.submissionId} not found`)
    if (submission.status === 'COMPLETED' || submission.status === 'FAILED') {
      throw new Error(`Submission is already in status ${submission.status}`)
    }

    const previousAssessment = await prisma.writingAssessment.findFirst({
      where: { submissionId: submission.id, status: { not: 'failed' } },
      select: { id: true },
    })
    if (previousAssessment) return { success: true, assessmentId: previousAssessment.id }

    const task: WritingTaskLike = {
      id: submission.task.id,
      version: submission.task.version,
      testType: submission.task.testType,
      taskNumber: submission.task.taskNumber,
      prompt: submission.task.prompt,
      minimumWords: submission.task.minimumWords,
      groundTruthJson: submission.task.groundTruthJson,
      requirementsJson: submission.task.requirementsJson,
    }
    const preflight = runWritingPreflight(task, submission.plainTextSnapshot)
    const context: EvaluationContext = {
      task,
      submission: {
        id: submission.id,
        submissionHash: submission.submissionHash,
        plainTextSnapshot: submission.plainTextSnapshot,
      },
      preflight,
    }

    const prompt = buildEvaluatorPrompt(context)
    const startTime = Date.now()
    const rawAssessment = await callGeminiWithValidation(prompt, context, options.modelName ?? DEFAULT_MODEL)
    const latencyMs = Date.now() - startTime
    const safeAssessment = validateWritingAssessment(rawAssessment, task, context.submission, preflight)

    const assessment = await prisma.writingAssessment.create({
      data: {
        submissionId: submission.id,
        rubricVersion: safeAssessment.rubricVersion,
        promptVersion: safeAssessment.promptVersion,
        provider: safeAssessment.provider,
        model: safeAssessment.model,
        assessmentJson: safeAssessment as any,
        taskPracticeBand: safeAssessment.taskPracticeBand,
        confidence: safeAssessment.confidence,
        status: safeAssessment.assessmentStatus,
        latencyMs,
        usageJson: {
          provider: safeAssessment.provider,
          model: safeAssessment.model,
          promptVersion: safeAssessment.promptVersion,
          preflightFlags: preflight.flags,
        },
      },
    })

    if (safeAssessment.errors.length > 0) {
      await prisma.writingError.createMany({
        data: safeAssessment.errors.map((error) => ({
          assessmentId: assessment.id,
          startOffset: error.span.start,
          endOffset: error.span.end,
          category: error.category,
          severity: error.severity,
          original: error.original,
          correction: error.correction,
          explanation: error.explanation,
          relatedLessonId: error.relatedGrammarLessonId,
        })),
      })
    }

    await prisma.writingSubmission.update({
      where: { id: submission.id },
      data: { status: safeAssessment.assessmentStatus === 'failed' ? 'FAILED' : 'COMPLETED' },
    })

    return { success: true, assessmentId: assessment.id }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown writing assessment error'
    console.error('Writing Evaluation Error:', error)
    await prisma.writingSubmission.update({
      where: { id: options.submissionId },
      data: { status: 'FAILED' },
    }).catch(() => undefined)
    return { success: false, error: message }
  }
}

function buildEvaluatorPrompt(context: EvaluationContext) {
  const criteria = criterionNamesForTask(context.task)
  const assessmentType = context.task.testType === 'general_english' ? 'cefr_practice' : 'ielts_practice'
  const rubricVersion = context.task.testType === 'general_english' ? 'fluentpath_cefr_writing_v1' : 'ielts_public_criteria_2023'

  return `You are an English-writing assessment assistant for FluentPath.

You provide an unofficial practice estimate only. You are not an IELTS examiner, you do not issue official IELTS scores, and you must never imply certification.

Assess only the submitted response against the supplied task, structured task data, rubric summary, and response text.

Rules:
1. Preserve the learner's original response exactly.
2. Score each criterion independently.
3. Use Task Achievement only for Task 1 and Task Response only for Task 2.
4. Base every criterion judgement on evidence from the response.
5. Do not award vocabulary credit for copied task text.
6. Do not use raw error counts as the sole basis of a grammar or vocabulary score.
7. Do not infer data that are absent from an Academic Task 1 visual or ground truth.
8. Do not accuse the learner of plagiarism or memorisation unless the application supplies verified evidence.
9. Do not rewrite the complete response as part of scoring.
10. Do not change the score to match the learner's target.
11. Return only data matching the JSON structure.
12. Use concise, constructive learner-facing language.

TASK:
${JSON.stringify({
    id: context.task.id,
    version: context.task.version,
    testType: context.task.testType,
    taskNumber: context.task.taskNumber,
    prompt: context.task.prompt,
    minimumWords: context.preflight.minimumWordCount,
    requirements: context.task.requirementsJson ?? [],
    groundTruth: context.task.groundTruthJson ?? null,
  }, null, 2)}

MECHANICAL PREFLIGHT:
${JSON.stringify(context.preflight, null, 2)}

SUBMISSION:
"""
${context.submission.plainTextSnapshot}
"""

Return JSON only with:
- schemaVersion "1.0"
- assessmentStatus one of completed, insufficient_response, needs_task_data, needs_review, failed
- assessmentType "${assessmentType}"
- taskId "${context.task.id}", taskVersion ${context.task.version}, submissionId "${context.submission.id}", submissionHash "${context.submission.submissionHash}"
- rubricVersion "${rubricVersion}", promptVersion "writing_phase6_v1"
- provider and model
- taskCompliance with the preflight counts and task checks
- exactly four criteria in this order: ${criteria.join(', ')}
- taskPracticeBand as null for general_english; otherwise a 0.5-step estimate
- errors only when each span exactly matches the learner text
- disclaimer exactly "This is an AI-generated practice estimate, not an official IELTS result."`
}

async function callGeminiWithValidation(
  prompt: string,
  context: EvaluationContext,
  modelName: string,
): Promise<WritingAssessmentType> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === 'placeholder-gemini-key') {
    console.warn('[Writing Evaluator] GEMINI_API_KEY not set - using unavailable-provider assessment')
    return getUnavailableProviderAssessment(context, modelName)
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      responseMimeType: 'application/json',
    },
  })

  let lastError: Error | null = null

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const result = await model.generateContent(prompt)
      const text = result.response.text().trim()
      const cleanJson = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
      return WritingAssessmentSchema.parse(JSON.parse(cleanJson))
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown Gemini validation error')
      console.warn(`[Writing Evaluator] Gemini attempt ${attempt} failed:`, lastError.message.slice(0, 300))
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1500))
    }
  }

  console.error('[Writing Evaluator] All Gemini attempts failed:', lastError?.message)
  return getUnavailableProviderAssessment(context, modelName)
}

function getUnavailableProviderAssessment(context: EvaluationContext, modelName: string): WritingAssessmentType {
  const criteria = criterionNamesForTask(context.task)
  const baseBand = context.task.testType === 'general_english' ? 0 : context.preflight.twentyWordsOrFewer ? 1 : 0
  const criterionItems = criteria.map((criterion) => ({
    criterion,
    anchorBand: baseBand,
    band: baseBand as WritingAssessmentType['criteria'][number]['band'],
    confidence: 'low' as const,
    summary: 'Assessment is unavailable because the AI provider is not configured.',
    evidence: [{ type: 'limitation' as const, claim: 'The writing was saved, but scoring could not run in this environment.', spans: [] }],
    nextBandActions: ['Try again after the assessment provider is configured.'],
  })) as WritingAssessmentType['criteria']

  return {
    schemaVersion: '1.0',
    assessmentStatus: 'needs_review',
    assessmentType: context.task.testType === 'general_english' ? 'cefr_practice' : 'ielts_practice',
    taskId: context.task.id,
    taskVersion: context.task.version,
    submissionId: context.submission.id,
    submissionHash: context.submission.submissionHash,
    rubricVersion: context.task.testType === 'general_english' ? 'fluentpath_cefr_writing_v1' : 'ielts_public_criteria_2023',
    promptVersion: 'writing_phase6_v1',
    provider: 'unavailable',
    model: modelName,
    taskCompliance: {
      taskType: context.task.testType === 'general_english'
        ? 'general_english'
        : context.task.taskNumber === 2
          ? 'task_2'
          : context.task.testType === 'general_training'
            ? 'general_task_1'
            : 'academic_task_1',
      rawWordCount: context.preflight.rawWordCount,
      effectiveWordCount: context.preflight.effectiveWordCount,
      minimumWordCount: context.preflight.minimumWordCount,
      underlength: context.preflight.underlength,
      connectedText: context.preflight.connectedText,
      primarilyEnglish: context.preflight.primarilyEnglish,
      copiedPromptWordCount: context.preflight.copiedPromptWordCount,
      promptRequirements: [],
      overviewPresent: null,
      purposeClear: null,
      toneAppropriate: null,
      positionClear: null,
    },
    criteria: criterionItems,
    taskPracticeBand: context.task.testType === 'general_english' ? null : baseBand,
    confidence: 'low',
    scoreRationale: 'The submission was saved, but FluentPath could not complete an AI assessment because the provider is unavailable.',
    strengths: [],
    priorityActions: [
      {
        priority: 1,
        action: 'Retry the assessment when the AI provider is available.',
        relatedCriterion: criteria[0],
        relatedLessonId: null,
      },
    ],
    errors: [],
    improvedOutline: [],
    vocabularySuggestions: [],
    reviewFlags: ['AI_PROVIDER_UNAVAILABLE', ...context.preflight.flags],
    disclaimer: 'This is an AI-generated practice estimate, not an official IELTS result.',
  }
}

export { calculateFullWritingMockBand } from './writing-pipeline'
