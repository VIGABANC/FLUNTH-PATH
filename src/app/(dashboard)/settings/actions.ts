'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'

const SettingsSchema = z.object({
  languagePref: z.enum(['ARABIC', 'FRENCH', 'NONE']),
  explanationPref: z.enum(['ENGLISH_FIRST', 'BILINGUAL', 'TRANSLATION_FIRST']),
  pronunciationPref: z.enum(['BRITISH', 'AMERICAN', 'MIXED']),
  studyGoalMinutes: z.coerce.number().int().min(5).max(240),
  timezone: z.string().min(1).max(80),
  reminderTime: z.string().max(20).optional(),
  studyDays: z.array(z.string()).default([]),
})

export async function updateSettings(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const parsed = SettingsSchema.safeParse({
    languagePref: formData.get('languagePref'),
    explanationPref: formData.get('explanationPref'),
    pronunciationPref: formData.get('pronunciationPref'),
    studyGoalMinutes: formData.get('studyGoalMinutes'),
    timezone: formData.get('timezone'),
    reminderTime: formData.get('reminderTime') || null,
    studyDays: formData.getAll('studyDays'),
  })

  if (!parsed.success) redirect('/settings?error=invalid')

  await prisma.userProfile.update({
    where: { id: user.id },
    data: parsed.data,
  })

  await writeAuditLog({
    actorId: user.id,
    action: 'settings.update',
    targetType: 'user_profile',
    targetId: user.id,
    summary: 'Learner updated learning preferences.',
    metadata: {
      fields: Object.keys(parsed.data),
    },
  })

  revalidatePath('/settings')
  revalidatePath('/dashboard')
  redirect('/settings?saved=1')
}
