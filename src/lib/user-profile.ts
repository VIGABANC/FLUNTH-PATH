import type { User } from '@supabase/supabase-js'

import prisma from '@/lib/prisma'

function stringMetadata(user: User, key: string) {
  const value = user.user_metadata?.[key]
  return typeof value === 'string' ? value : undefined
}

export async function ensureUserProfile(user: User) {
  return prisma.userProfile.upsert({
    where: { id: user.id },
    create: {
      id: user.id,
      email: user.email ?? `${user.id}@unknown.fluentpath.local`,
      displayName: stringMetadata(user, 'display_name') ?? stringMetadata(user, 'full_name'),
      avatarUrl: stringMetadata(user, 'avatar_url'),
      studyDays: [],
    },
    update: {
      email: user.email ?? undefined,
      displayName: stringMetadata(user, 'display_name') ?? stringMetadata(user, 'full_name'),
      avatarUrl: stringMetadata(user, 'avatar_url'),
    },
  })
}
