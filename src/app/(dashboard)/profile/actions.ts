'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const displayName = String(formData.get('displayName') ?? '').trim().slice(0, 120)
  const avatarUrlRaw = String(formData.get('avatarUrl') ?? '').trim()
  const avatarUrl = avatarUrlRaw.length > 0 ? avatarUrlRaw.slice(0, 500) : null

  await prisma.userProfile.update({
    where: { id: user.id },
    data: { displayName: displayName || null, avatarUrl },
  })

  await writeAuditLog({
    actorId: user.id,
    action: 'profile.update',
    targetType: 'user_profile',
    targetId: user.id,
    summary: 'Learner updated their profile fields.',
    metadata: { fields: ['displayName', 'avatarUrl'] },
  })

  revalidatePath('/profile')
  revalidatePath('/dashboard')
  redirect('/profile?saved=1')
}
