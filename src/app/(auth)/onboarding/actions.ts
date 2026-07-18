'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { ensureUserProfile } from '@/lib/user-profile'

const learningGoals = [
  'IMPROVE_GENERAL',
  'REACH_A2',
  'REACH_B1',
  'REACH_B2',
  'PREPARE_IELTS_5_5',
  'PREPARE_IELTS_6_PLUS',
  'IMPROVE_GRAMMAR',
  'IMPROVE_VOCABULARY',
  'IMPROVE_READING',
  'IMPROVE_WRITING',
  'IMPROVE_LISTENING',
  'IMPROVE_SPEAKING',
  'PROFESSIONAL_ENGLISH',
] as const

const onboardingSchema = z.object({
  learningGoal: z.enum(learningGoals),
  languagePref: z.enum(['NONE', 'ARABIC', 'FRENCH', 'BOTH']),
  explanationPref: z.enum(['ENGLISH_FIRST', 'BILINGUAL', 'TRANSLATION_FIRST']),
  pronunciationPref: z.enum(['MIXED', 'BRITISH', 'AMERICAN']),
  ieltsType: z.enum(['NONE', 'ACADEMIC', 'GENERAL_TRAINING']),
  targetCefrLevel: z.enum(['A2', 'B1', 'B2']),
  nativeLanguage: z.string().trim().max(80).optional(),
  interfaceTheme: z.enum(['system', 'light', 'dark']),
  studyGoalMinutes: z.coerce.number().int().min(10).max(120),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal('')),
  ieltsBandTarget: z.coerce.number().min(4).max(9).optional(),
  targetIeltsDate: z.string().optional(),
  studyDays: z.array(z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'])).min(1),
  selfAssessment: z.object({
    grammar: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
    vocabulary: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
    reading: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
    listening: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
    writing: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
    speaking: z.enum(['A1', 'A2', 'B1', 'B2', 'UNSURE']),
  }),
})

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  await ensureUserProfile(user)

  const parsed = onboardingSchema.parse({
    learningGoal: formData.get('learningGoal'),
    languagePref: formData.get('languagePref'),
    explanationPref: formData.get('explanationPref'),
    pronunciationPref: formData.get('pronunciationPref'),
    ieltsType: formData.get('ieltsType'),
    targetCefrLevel: formData.get('targetCefrLevel'),
    nativeLanguage: formData.get('nativeLanguage') || undefined,
    interfaceTheme: formData.get('interfaceTheme'),
    studyGoalMinutes: formData.get('studyGoalMinutes'),
    reminderTime: formData.get('reminderTime') || '',
    ieltsBandTarget: formData.get('ieltsBandTarget') || undefined,
    targetIeltsDate: formData.get('targetIeltsDate') || undefined,
    studyDays: formData.getAll('studyDays'),
    selfAssessment: {
      grammar: formData.get('selfGrammar'),
      vocabulary: formData.get('selfVocabulary'),
      reading: formData.get('selfReading'),
      listening: formData.get('selfListening'),
      writing: formData.get('selfWriting'),
      speaking: formData.get('selfSpeaking'),
    },
  })

  await prisma.userProfile.update({
    where: { id: user.id },
    data: {
      learningGoal: parsed.learningGoal,
      languagePref: parsed.languagePref,
      explanationPref: parsed.explanationPref,
      pronunciationPref: parsed.pronunciationPref,
      studyGoalMinutes: parsed.studyGoalMinutes,
      studyDays: parsed.studyDays,
      reminderTime: parsed.reminderTime || null,
      ieltsType: parsed.ieltsType,
      targetIeltsDate: parsed.targetIeltsDate ? new Date(parsed.targetIeltsDate) : null,
      ieltsBandTarget: parsed.ieltsType === 'NONE' ? null : (parsed.ieltsBandTarget ?? 6),
      targetCefrLevel: parsed.targetCefrLevel,
      nativeLanguage: parsed.nativeLanguage || null,
      interfaceTheme: parsed.interfaceTheme,
      selfAssessment: parsed.selfAssessment,
      onboardingDone: true,
    },
  })

  redirect('/placement')
}
