import { CheckCircle2, Circle, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

export function LearningPath({ currentLevel, targetLevel }: { currentLevel: string, targetLevel: string }) {
  const levels = ['A1', 'A2', 'B1', 'B2']
  const currentIndex = levels.indexOf(currentLevel) >= 0 ? levels.indexOf(currentLevel) : 0
  const targetIndex = levels.indexOf(targetLevel) >= 0 ? levels.indexOf(targetLevel) : 3

  return (
    <div className="relative pt-8 pb-4">
      {/* Background line */}
      <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2 rounded-full z-0" />

      {/* Progress line */}
      <div
        className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full z-0 transition-all duration-1000"
        style={{ width: `${(currentIndex / (levels.length - 1)) * 100}%` }}
      />

      <div className="relative z-10 flex justify-between">
        {levels.map((level, idx) => {
          const isCompleted = idx < currentIndex
          const isCurrent = idx === currentIndex
          const isTarget = idx === targetIndex
          const isLocked = idx > currentIndex

          return (
            <div key={level} className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                  isCompleted ? "bg-primary border-primary text-primary-foreground" :
                  isCurrent ? "bg-background border-primary text-primary ring-4 ring-primary/20" :
                  "bg-muted border-muted text-muted-foreground"
                )}
              >
                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> :
                 isLocked && !isTarget ? <Lock className="w-4 h-4 opacity-50" /> :
                 <span className="font-bold text-sm">{level}</span>}
              </div>
              <div className="text-center">
                <span className={cn(
                  "text-sm font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}>
                  {level}
                </span>
                {isTarget && (
                  <div className="text-[10px] uppercase tracking-wider font-bold text-primary mt-1">Goal</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
