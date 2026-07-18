import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { generateDailyPlan } from '@/lib/daily-plan-generator'
import { BentoCard } from '@/components/ui/stitch/BentoCard'
import { ProgressRing } from '@/components/ui/stitch/ProgressRing'
import { ActivityRow } from '@/components/ui/stitch/ActivityRow'

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({
    where: { id: user.id }
  })

  if (!profile) redirect('/login')
  if (!profile.onboardingDone) redirect('/onboarding')

  const cefrProfile = await prisma.cefrSkillProfile.findUnique({
    where: { userId: user.id }
  })

  // Generate or fetch today's plan
  const dailyPlan = await generateDailyPlan(profile, cefrProfile)
  const tasks = dailyPlan.tasks as any[]
  
  // Calculate Progress
  const completedMins = 12 // Placeholder for real activity
  const goalMins = profile.studyGoalMinutes
  const progressPercent = Math.min(100, Math.round((completedMins / goalMins) * 100))

  return (
    <div className="flex flex-col gap-lg animate-in fade-in max-w-container-max mx-auto w-full">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md text-start">
        <div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-xs">
            Welcome back, {profile.displayName || profile.email.split('@')[0]}
          </p>
          <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface">
            Your Learning Journey
          </h2>
        </div>
        {!profile.placementDone && (
          <Link href="/placement" className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
            Take Placement Test
          </Link>
        )}
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-md md:gap-lg">
        
        {/* Continue Learning (Hero Card) */}
        <BentoCard variant="lowest" className="col-span-1 md:col-span-8 min-h-[220px]">
          {/* Decorative Background */}
          <div 
            aria-label="Abstract geometric 3D rendering of soft, floating spheres and planes in shades of Indigo and deep blue." 
            className="absolute inset-0 z-0 opacity-20 pointer-events-none bg-cover bg-center" 
            role="img" 
            style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCqqCyTXboPCj6oi5ORP9iohBW-Qn7wxURHyD0B5ZHtfTD-WnPo5Jp62M9M_iA5iOXlN84vlOc39aXYie6vJJsuc4EjXTsm5lUr9-2LHclMARWpth_DfKRMLq55EWBPOjDz6pJ90MGXmO5Ww1UVDpenVJ409lvL_7klMkWL_Xbgqm9QwCN6gJTMPzBtdkfMKLUoCSxKJQRXjB9WjrVr2Bs5tIsJNsZ_GUxK50S-1dCK1vun50rCuN9oD3sRR8OCWxH1vG8iY8zMd2E')" }}
          ></div>
          
          <div className="relative z-10 flex-1 flex flex-col justify-between h-full text-start">
            <div>
              <span className="inline-block px-3 py-1 bg-surface-container text-on-surface dark:text-inverse-on-surface font-label-md text-label-md rounded-full mb-md border border-outline-variant">
                {profile.cefrLevel || 'B2'} Level
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface mb-sm">Resume: Advanced Practice</h3>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Continue your progress towards {profile.targetCefrLevel || 'IELTS 7.5'}. Master new concepts to reach your goal.
              </p>
            </div>
            
            <div className="mt-xl text-start">
              <button aria-label="Resume Activity" className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer">
                <span className="material-symbols-outlined me-2 text-[18px]">play_arrow</span>
                Resume Activity
              </button>
            </div>
          </div>
        </BentoCard>

        {/* Progress Card */}
        <BentoCard variant="lowest" className="col-span-1 md:col-span-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-md">
            <h3 className="font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface">Daily Goal</h3>
            <span aria-hidden="true" className="material-symbols-outlined text-secondary text-[24px]">local_fire_department</span>
          </div>
          
          {/* Minutes Ring & Info */}
          <div className="flex items-center gap-md mb-lg">
            <ProgressRing percent={progressPercent} size={64} />
            <div>
              <p className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface">{completedMins} <span className="font-body-md text-body-md text-on-surface-variant">/ {goalMins} min</span></p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">On track for today</p>
            </div>
          </div>
          
          {/* Mastery Heatmap */}
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant mb-sm uppercase tracking-wider">This Week</p>
            <div className="flex justify-between gap-1">
              {[0.2, 0.6, 1, 0.4, 0.8, 0, 0].map((opacity, i) => (
                <div key={i} className={`w-full aspect-square rounded-sm ${opacity > 0 ? 'bg-secondary' : 'bg-surface-variant'}`} style={{ opacity: opacity > 0 ? opacity : 1 }}></div>
              ))}
            </div>
          </div>
        </BentoCard>

        {/* Today's Plan */}
        <BentoCard variant="lowest" className="col-span-1 md:col-span-8">
          <div className="flex justify-between items-center mb-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface">Recommended Next</h3>
            <button aria-label="View All Recommended" className="text-primary font-label-md text-label-md hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded-sm cursor-pointer">View All</button>
          </div>
          
          <div className="flex flex-col gap-sm">
            {tasks.slice(0, 3).map((task, i) => (
              <ActivityRow
                key={i}
                title={task.title}
                subtitle={`Est. ${task.estimatedMinutes} mins`}
                done={task.done}
                icon={
                  task.title.includes('Grammar') ? 'menu_book' : 
                  task.title.includes('Vocab') ? 'translate' : 
                  'auto_stories'
                }
              />
            ))}
            {tasks.length === 0 && (
               <div className="text-center py-lg text-on-surface-variant font-body-md">
                 You are all caught up for today!
               </div>
            )}
          </div>
        </BentoCard>

        {/* Mini Metrics */}
        <div className="col-span-1 md:col-span-4 flex flex-col gap-md text-start">
          {/* Reviews Due */}
          <BentoCard variant="lowest" interactive className="flex-1 flex items-center justify-between p-lg" onClick={() => {}}>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant mb-xs">Spaced Repetition</p>
              <h3 className="font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface">12 Reviews Due</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
              <span aria-hidden="true" className="material-symbols-outlined text-[24px]">psychology</span>
            </div>
          </BentoCard>
          
          {/* IELTS Target */}
          <BentoCard variant="lowest" className="flex-1 flex items-center justify-between p-lg">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant mb-xs">Current Goal</p>
              <h3 className="font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface">
                {profile.learningGoal.includes('IELTS') ? `IELTS Band ${profile.ieltsBandTarget || 5.5}` : `${profile.targetCefrLevel || 'B2'} Target`}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface dark:text-inverse-on-surface">
              <span aria-hidden="true" className="material-symbols-outlined text-[24px]">school</span>
            </div>
          </BentoCard>
        </div>
        
      </div>
    </div>
  )
}


