import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookOpen, CheckCircle2, Lock, ArrowLeft, PlayCircle, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ensureGrammarAcademyCurriculum } from "@/lib/grammar/server"

export const dynamic = "force-dynamic"

export default async function AcademyLevelPage({ params }: { params: Promise<{ level: string }> }) {
  await ensureGrammarAcademyCurriculum()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { level } = await params
  const cefrLevel = level.toUpperCase()
  if (!['A1', 'A2', 'B1', 'B2'].includes(cefrLevel)) {
    notFound()
  }

  // Fetch the course and modules
  const course = await prisma.grammarCourse.findUnique({
    where: { slug: `${cefrLevel.toLowerCase()}-grammar` },
    include: {
      modules: {
        include: {
          lessons: {
            orderBy: { orderIndex: 'asc' },
            include: {
              masteryRecords: user ? { where: { userId: user.id } } : false,
            },
          }
        },
        orderBy: { orderIndex: 'asc' }
      }
    }
  })

  if (!course) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold">Course Not Found</h1>
        <p className="text-muted-foreground">The curriculum for this level is currently being prepared.</p>
        <Link href="/dashboard" className="text-primary hover:underline">Return to Dashboard</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl flex flex-col gap-8 animate-in fade-in">
      <header className="flex flex-col gap-4 mb-2 relative">
        <div>
          <Link href="/academy" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to Academy
          </Link>
          <div className="flex items-center gap-3 mb-3">
             <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
               {cefrLevel}
             </div>
             <h1 className="text-4xl font-bold tracking-tight text-foreground">
               {course.title}
             </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {course.description}
          </p>
        </div>
      </header>

      <div className="space-y-10">
        {course.modules.map((module, idx) => {
          const isModuleLocked = idx > 0; // Mock progression lock for UI purposes
          return (
          <section key={module.id} className={`space-y-6 ${isModuleLocked ? 'opacity-80' : ''}`}>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold text-sm">
                  {idx + 1}
                </div>
                <h2 className="text-2xl font-bold text-foreground">{module.title}</h2>
              </div>
              {isModuleLocked && (
                <span className="text-sm font-semibold text-muted-foreground flex items-center gap-1 bg-muted px-3 py-1 rounded-full"><Lock className="w-4 h-4" /> Locked</span>
              )}
            </div>
            
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {module.lessons.map((lesson, lessonIdx) => {
                const mastery = lesson.masteryRecords[0]
                const isPublished = lesson.contentStatus === 'PUBLISHED'
                const isLocked = isModuleLocked || (!isPublished && lessonIdx > 0);
                
                return (
                <Link
                  key={lesson.id}
                  href={!isLocked && isPublished ? `/academy/lesson/${lesson.slug}` : `#`}
                  className={`group relative flex flex-col justify-between p-6 rounded-2xl border bg-card transition-all duration-200 ${
                    !isLocked && isPublished 
                      ? 'hover:border-primary/50 hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2' 
                      : 'opacity-70 cursor-not-allowed border-border/50'
                  }`}
                  aria-disabled={isLocked || !isPublished}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform ${
                        mastery?.state === 'MASTERED' ? 'bg-success/10 text-success' : 
                        isLocked ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary group-hover:scale-105'
                      }`}>
                        {mastery?.state === 'MASTERED' ? <CheckCircle2 className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
                      </div>
                    </div>
                    <div>
                      <h3 className={`font-bold text-lg line-clamp-2 leading-tight transition-colors ${!isLocked && 'group-hover:text-primary'}`}>
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                        {lesson.learningObjective}
                      </p>
                    </div>
                  </div>
                  
                  <div className="pt-6 mt-6 border-t border-border/50 flex items-center justify-between text-sm font-semibold">
                    <span className="flex items-center text-muted-foreground">
                      <Clock className="w-4 h-4 mr-1" /> {lesson.estimatedMinutes} mins
                    </span>
                    
                    {isLocked ? (
                      <span className="flex items-center text-muted-foreground uppercase tracking-wider text-xs"><Lock className="w-3 h-3 mr-1" /> Locked</span>
                    ) : !isPublished ? (
                      <span className="flex items-center text-amber-600 uppercase tracking-wider text-xs"> Coming Soon</span>
                    ) : mastery ? (
                      <span className="text-success uppercase tracking-wider text-xs">{mastery.state.replace('_', ' ')}</span>
                    ) : (
                      <span className="flex items-center text-primary group-hover:translate-x-1 transition-transform">
                        Start <PlayCircle className="w-4 h-4 ml-1" />
                      </span>
                    )}
                  </div>
                </Link>
              )})}
            </div>
          </section>
        )})}
      </div>
    </div>
  )
}
