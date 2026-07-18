import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { ensureGrammarAcademyCurriculum } from "@/lib/grammar/server"
import { BentoCard } from "@/components/ui/stitch/BentoCard"

export const dynamic = "force-dynamic"

export default async function AcademyHomepage() {
  await ensureGrammarAcademyCurriculum()

  const courses = await prisma.grammarCourse.findMany({
    orderBy: { orderIndex: 'asc' },
    include: {
      _count: {
        select: { modules: true }
      }
    }
  })

  return (
    <div className="mx-auto max-w-container-max flex flex-col gap-lg animate-in fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-xs text-start">
        <div>
          <div className="inline-flex items-center gap-sm rounded-full bg-primary/10 px-3 py-1 font-label-md text-label-sm uppercase tracking-wider text-primary mb-sm">
            <span className="material-symbols-outlined text-[14px]">menu_book</span>
            120 ordered A1-B2 lessons
          </div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface tracking-tight">
            Grammar Academy
          </h1>
          <p className="mt-xs text-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Master English grammar step-by-step from A1 to B2. Complete lessons, pass checkpoints, and track your mastery.
          </p>
        </div>
      </header>

      {/* Featured Next Lesson */}
      <BentoCard variant="lowest" className="relative flex flex-col md:flex-row items-center justify-between group p-lg md:p-xl min-h-[140px]">
        {/* Decorative Background */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCqqCyTXboPCj6oi5ORP9iohBW-Qn7wxURHyD0B5ZHtfTD-WnPo5Jp62M9M_iA5iOXlN84vlOc39aXYie6vJJsuc4EjXTsm5lUr9-2LHclMARWpth_DfKRMLq55EWBPOjDz6pJ90MGXmO5Ww1UVDpenVJ409lvL_7klMkWL_Xbgqm9QwCN6gJTMPzBtdkfMKLUoCSxKJQRXjB9WjrVr2Bs5tIsJNsZ_GUxK50S-1dCK1vun50rCuN9oD3sRR8OCWxH1vG8iY8zMd2E')" }}></div>
        <div className="relative z-10 space-y-xs flex-1 mb-md md:mb-0 text-start">
           <span className="font-label-md text-label-sm uppercase tracking-wider text-primary">Resume Learning</span>
           <h3 className="font-headline-md text-headline-md text-on-surface dark:text-inverse-on-surface">A1 Elementary - Unit 1</h3>
           <p className="font-body-md text-body-md text-on-surface-variant">Present Simple & Daily Routines. Finish the checkpoint to unlock Unit 2.</p>
        </div>
        <div className="relative z-10 w-full md:w-auto text-start">
           <button className="w-full md:w-auto inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer">
             <span className="material-symbols-outlined me-2 text-[18px]">play_arrow</span>
             Continue
           </button>
        </div>
      </BentoCard>

      <h2 className="font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface text-start mt-md mb-xs">Course Levels</h2>
      
      <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, idx) => {
          const isLocked = idx > 1; 
          return (
            <Link
              key={course.id}
              href={isLocked ? '#' : `/academy/${course.cefrLevel.toLowerCase()}`}
              className={`group relative flex flex-col justify-between p-lg rounded-2xl border bg-surface-container-lowest transition-all duration-200 ${isLocked ? 'opacity-70 cursor-not-allowed border-outline-variant' : 'hover:border-primary/50 hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'}`}
              aria-disabled={isLocked}
            >
              <div className="space-y-md text-start">
                <div className="flex items-start justify-between">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm transition-transform ${isLocked ? 'bg-surface-container text-on-surface-variant' : 'bg-primary/10 text-primary group-hover:scale-105'}`}>
                    <span className="font-bold text-xl">{course.cefrLevel}</span>
                  </div>
                  {isLocked && (
                    <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px]">lock</span>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className={`font-headline-sm text-headline-sm text-on-surface dark:text-inverse-on-surface line-clamp-1 transition-colors ${!isLocked && 'group-hover:text-primary'}`}>
                    {course.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-sm line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>
                </div>
              </div>

              <div className="pt-md mt-md border-t border-outline-variant flex items-center justify-between font-label-md text-label-md">
                <span className={isLocked ? 'text-on-surface-variant' : 'text-on-surface'}>{course._count.modules} Modules</span>
                {!isLocked ? (
                  <span className="flex items-center text-primary group-hover:translate-x-1 transition-transform">
                    View Course 
                    <span className="material-symbols-outlined text-[16px] ms-0.5">chevron_right</span>
                  </span>
                ) : (
                  <span className="text-on-surface-variant text-[11px] uppercase tracking-wider">Locked</span>
                )}
              </div>
            </Link>
          )
        })}
        {courses.length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-center border-2 border-dashed border-outline-variant rounded-2xl bg-surface-container-low/20">
            <span className="material-symbols-outlined text-on-surface-variant text-[48px] mb-md">menu_book</span>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">No courses available yet</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mt-xs">Run the database seed script to populate the grammar academy content.</p>
          </div>
        )}
      </div>
    </div>
  )
}

