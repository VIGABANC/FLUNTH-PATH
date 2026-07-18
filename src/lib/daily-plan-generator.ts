import { UserProfile, CefrSkillProfile } from '@prisma/client'
import { prisma } from '@/lib/prisma'

type DailyPlanTask = {
  type: string
  title: string
  estimatedMinutes: number
  reason: string
  done: boolean
}

export async function generateDailyPlan(user: UserProfile, profile: CefrSkillProfile | null) {
  // Check if a plan already exists for today
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let currentPlan = await prisma.dailyPlan.findFirst({
    where: {
      userId: user.id,
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }
  })

  if (currentPlan) return currentPlan

  // Deterministic rules engine for the learner's current evidence.
  const tasks: DailyPlanTask[] = []
  let estimatedTime = 0
  const maxTime = user.studyGoalMinutes
  const canAdd = (minutes: number) => estimatedTime === 0 || estimatedTime + minutes <= maxTime
  const addTask = (task: DailyPlanTask) => {
    if (!canAdd(task.estimatedMinutes)) return false
    tasks.push(task)
    estimatedTime += task.estimatedMinutes
    return true
  }

  // 1. Primary Activity (Based on goal and weakest assessed skill)
  // If no profile, recommend placement test
  if (!user.placementDone || !profile) {
    addTask({
      type: 'PLACEMENT',
      title: 'Complete Placement Test',
      estimatedMinutes: 10,
      reason: 'We need to estimate your level to personalize your plan.',
      done: false
    })
  } else {
    // Find weakest skill
    const skills = [
      { name: 'Grammar', level: profile.grammarLevel },
      { name: 'Vocabulary', level: profile.vocabularyLevel },
      { name: 'Reading', level: profile.readingLevel }
    ].filter(s => s.level !== null)

    // A1 < A2 < B1 < B2 - sort logic
    const levelScore = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4 }
    skills.sort((a, b) => levelScore[a.level as keyof typeof levelScore] - levelScore[b.level as keyof typeof levelScore])

    const weakestSkill = skills[0]?.name || 'Grammar'
    const topGap = profile.gaps[0]?.replace(/-/g, ' ')
    const focusReason = topGap
      ? `Placement evidence suggests reviewing ${topGap} in ${weakestSkill}.`
      : `Targeting your weakest assessed area (${weakestSkill}) to improve your overall level.`

    addTask({
      type: 'LEARN',
      title: `New ${weakestSkill} Lesson`,
      estimatedMinutes: maxTime < 15 ? 10 : 15,
      reason: focusReason,
      done: false
    })

    // 2. Review Activity (FSRS)
    if (estimatedTime < maxTime) {
      addTask({
        type: 'REVIEW',
        title: 'Review Flashcards',
        estimatedMinutes: 5,
        reason: 'Spaced repetition helps move words to long-term memory.',
        done: false
      })
    }

    // 3. Goal-specific action
    if (estimatedTime < maxTime && user.learningGoal.includes('IELTS')) {
      addTask({
        type: 'PRACTICE',
        title: 'IELTS Listening Practice',
        estimatedMinutes: 10,
        reason: 'Aligns with your primary goal of preparing for IELTS.',
        done: false
      })
    } else if (estimatedTime < maxTime) {
      addTask({
        type: 'PRACTICE',
        title: 'Reading Lab Story',
        estimatedMinutes: 10,
        reason: 'Reading in context is the best way to naturally absorb language.',
        done: false
      })
    }
  }

  // Save plan
  const newPlan = await prisma.dailyPlan.create({
    data: {
      userId: user.id,
      date: today,
      tasks: tasks
    }
  })

  return newPlan
}
