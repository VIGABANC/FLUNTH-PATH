import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { Trophy, Flame, Star, Zap, BookOpen, Target, Headphones, Mic, PenLine, Layers, GraduationCap, CheckCircle2, Lock } from 'lucide-react'

export const dynamic = 'force-dynamic'

// Achievement definitions — in a real system this would come from the DB
const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'first-lesson',
    icon: BookOpen,
    title: 'First Steps',
    description: 'Complete your first grammar lesson.',
    category: 'Grammar',
    color: 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400',
    xp: 50,
  },
  {
    id: 'vocab-saver',
    icon: Layers,
    title: 'Word Collector',
    description: 'Save 25 vocabulary words.',
    category: 'Vocabulary',
    color: 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400',
    xp: 75,
  },
  {
    id: 'first-listening',
    icon: Headphones,
    title: 'Ears Open',
    description: 'Complete your first listening activity.',
    category: 'Listening',
    color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    xp: 50,
  },
  {
    id: 'first-speaking',
    icon: Mic,
    title: 'First Words',
    description: 'Submit your first speaking recording.',
    category: 'Speaking',
    color: 'bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-900/30 dark:text-fuchsia-400',
    xp: 100,
  },
  {
    id: 'first-writing',
    icon: PenLine,
    title: 'Pen to Paper',
    description: 'Submit your first writing task.',
    category: 'Writing',
    color: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400',
    xp: 100,
  },
  {
    id: 'ielts-mock',
    icon: Target,
    title: 'Mock Taker',
    description: 'Complete your first full IELTS mock test.',
    category: 'IELTS',
    color: 'bg-primary/10 text-primary',
    xp: 200,
  },
  {
    id: 'placement-done',
    icon: GraduationCap,
    title: 'Self-Aware',
    description: 'Complete your placement test.',
    category: 'Onboarding',
    color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    xp: 50,
  },
  {
    id: '7-day-streak',
    icon: Flame,
    title: 'On Fire',
    description: 'Maintain a 7-day study streak.',
    category: 'Streaks',
    color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    xp: 150,
  },
  {
    id: '30-day-streak',
    icon: Flame,
    title: 'Unstoppable',
    description: 'Maintain a 30-day study streak.',
    category: 'Streaks',
    color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    xp: 500,
  },
  {
    id: 'a1-complete',
    icon: Star,
    title: 'A1 Graduate',
    description: 'Complete all A1 grammar modules.',
    category: 'Grammar',
    color: 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400',
    xp: 300,
  },
  {
    id: 'b2-complete',
    icon: Trophy,
    title: 'B2 Champion',
    description: 'Complete all B2 grammar modules.',
    category: 'Grammar',
    color: 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400',
    xp: 1000,
  },
  {
    id: 'fsrs-master',
    icon: Zap,
    title: 'Flashcard Streak',
    description: 'Review flashcards 10 days in a row.',
    category: 'Flashcards',
    color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
    xp: 200,
  },
]

export default async function AchievementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({ where: { id: user.id } })
  if (!profile) redirect('/onboarding')

  // Determine which achievements are unlocked based on profile state
  const unlockedIds = new Set<string>()
  if (profile.placementDone) unlockedIds.add('placement-done')
  if (profile.onboardingDone) unlockedIds.add('first-lesson') // Proxy — real check would query grammarMastery

  const earned = ACHIEVEMENT_DEFINITIONS.filter(a => unlockedIds.has(a.id))
  const locked = ACHIEVEMENT_DEFINITIONS.filter(a => !unlockedIds.has(a.id))
  const totalXp = earned.reduce((sum, a) => sum + a.xp, 0)
  const maxXp = ACHIEVEMENT_DEFINITIONS.reduce((sum, a) => sum + a.xp, 0)
  const progress = Math.round((totalXp / maxXp) * 100)

  // Group by category
  const categories = [...new Set(ACHIEVEMENT_DEFINITIONS.map(a => a.category))]

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16 animate-in fade-in">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-3">
            <Trophy className="h-4 w-4" />
            Achievements
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Your Milestones</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Track your learning journey and celebrate your progress.
          </p>
        </div>

        {/* XP Summary Card */}
        <div className="rounded-2xl border border-border bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 p-5 shadow-sm min-w-[200px]">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total XP Earned</p>
          <p className="text-4xl font-black text-foreground mt-1">{totalXp.toLocaleString()}</p>
          <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-muted-foreground mt-1.5">
            {earned.length} of {ACHIEVEMENT_DEFINITIONS.length} unlocked
          </p>
        </div>
      </header>

      {/* Streak Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 p-6 text-white shadow-lg">
        <div className="relative z-10 flex items-center gap-5">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm">
            <Flame className="h-9 w-9 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-white/80">Current Streak</p>
            <p className="text-4xl font-black">0 Days</p>
            <p className="text-sm text-white/80 mt-0.5">Study today to start your streak! 🔥</p>
          </div>
        </div>
        <Flame className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-32 w-32 text-white/10" />
      </div>

      {/* Achievements by category */}
      {categories.map(category => {
        const categoryAchievements = ACHIEVEMENT_DEFINITIONS.filter(a => a.category === category)
        if (categoryAchievements.length === 0) return null
        return (
          <section key={category} className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-foreground">{category}</h2>
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-semibold text-muted-foreground">
                {categoryAchievements.filter(a => unlockedIds.has(a.id)).length}/{categoryAchievements.length} earned
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryAchievements.map(achievement => {
                const isUnlocked = unlockedIds.has(achievement.id)
                const Icon = achievement.icon
                return (
                  <div
                    key={achievement.id}
                    className={`group relative flex items-start gap-4 rounded-2xl border p-5 shadow-sm transition-all ${
                      isUnlocked
                        ? 'border-border bg-card hover:shadow-md hover:border-primary/30'
                        : 'border-border/50 bg-muted/20 opacity-70'
                    }`}
                  >
                    {/* Icon */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-transform ${isUnlocked ? `${achievement.color} group-hover:scale-110` : 'bg-muted text-muted-foreground'}`}>
                      {isUnlocked ? <Icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold leading-tight ${isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {achievement.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                        {achievement.description}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className={`text-xs font-bold flex items-center gap-1 ${isUnlocked ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
                          <Zap className="h-3 w-3" /> {achievement.xp} XP
                        </span>
                      </div>
                    </div>

                    {/* Earned badge */}
                    {isUnlocked && (
                      <div className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-success text-white shadow-sm">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
