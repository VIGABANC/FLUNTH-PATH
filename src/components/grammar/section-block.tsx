"use client"

import {
  CalendarDays,
  ClipboardCheck,
  FileText,
  Flag,
  Lightbulb,
  MessageSquareText,
  Mic2,
  PencilLine,
  Scale,
  Table2,
  Target,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

function ContextBlock({ content }: { content: any }) {
  return (
    <div className="space-y-4">
      {content.text && <p className="text-base italic text-muted-foreground">{content.text}</p>}
      {content.dialogue && (
        <div className="space-y-3">
          {content.dialogue.map((line: any, i: number) => (
            <div key={i} className={cn("flex gap-3 rounded-lg p-3", i % 2 === 0 ? "bg-primary/10" : "bg-muted/60")}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold">
                {line.speaker[0]}
              </div>
              <div>
                <div className="mb-1 text-xs font-semibold text-primary">{line.speaker}</div>
                <div className="text-sm">&ldquo;{line.line}&rdquo;</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {content.note && (
        <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <PencilLine className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{content.note}</span>
        </div>
      )}
    </div>
  )
}

function MeaningUseBlock({ content }: { content: any }) {
  return (
    <div className="space-y-3">
      {content.points?.map((point: string, i: number) => (
        <div key={i} className="flex gap-3">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
            {i + 1}
          </div>
          <p className="text-sm leading-relaxed">{point.replace(/\*\*/g, "")}</p>
        </div>
      ))}
      {content.rules?.map((rule: any, i: number) => (
        <div key={i} className="grid grid-cols-[80px_1fr_1fr] items-start gap-3 rounded-lg border bg-muted/30 p-3">
          <div className="text-sm font-bold text-primary">{rule.article}</div>
          <div className="text-sm text-muted-foreground">{rule.use}</div>
          <div className="text-sm italic">{rule.example}</div>
        </div>
      ))}
    </div>
  )
}

function FormTableBlock({ content }: { content: any }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-primary/10 text-left">
            {content.headers?.map((h: string, i: number) => (
              <th key={i} className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {content.rows?.map((row: string[], i: number) => (
            <tr key={i} className={cn("border-t", i % 2 === 0 ? "bg-background" : "bg-muted/30")}>
              {row.map((cell: string, j: number) => (
                <td key={j} className={cn("px-4 py-3", j === 0 && "font-medium text-primary/80")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {content.notes && (
        <div className="flex gap-2 border-t bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{content.notes}</span>
        </div>
      )}
    </div>
  )
}

function PronunciationBlock({ content }: { content: any }) {
  return (
    <div className="space-y-2">
      {content.items?.map((item: any, i: number) => (
        <div key={i} className="flex items-start gap-4 rounded-lg bg-muted/40 px-4 py-2">
          {item.word && <div className="shrink-0 font-mono font-bold text-primary">{item.word}</div>}
          {item.form && <div className="shrink-0 font-mono font-bold text-primary">{item.form}</div>}
          {item.ipa && <div className="shrink-0 text-sm text-muted-foreground">{item.ipa}</div>}
          <div className="text-sm">{item.note}</div>
        </div>
      ))}
    </div>
  )
}

function ExamplesBlock({ content }: { content: any }) {
  return (
    <div className="space-y-3">
      {content.items?.map((item: any, i: number) => (
        <div key={i} className="space-y-1 border-l-4 border-primary pl-4">
          <p className="font-medium italic">&ldquo;{item.sentence}&rdquo;</p>
          {item.note && <p className="text-xs text-muted-foreground">{item.note}</p>}
        </div>
      ))}
    </div>
  )
}

function CommonErrorsBlock({ content }: { content: any }) {
  return (
    <div className="space-y-3">
      {content.errors?.map((err: any, i: number) => (
        <div key={i} className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/20">
          <div className="flex items-start gap-2">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
            <span className="text-sm text-red-700 line-through dark:text-red-300">{err.wrong}</span>
          </div>
          <div className="flex items-start gap-2">
            <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-500" aria-hidden="true" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">{err.right}</span>
          </div>
          {err.tip && <p className="pl-5 text-xs text-muted-foreground">{err.tip}</p>}
        </div>
      ))}
    </div>
  )
}

interface SectionBlockProps {
  type: string
  title?: string
  content: any
}

type SectionIcon = LucideIcon

export function SectionBlock({ type, title, content }: SectionBlockProps) {
  const sectionMeta: Record<string, { icon: SectionIcon; color: string }> = {
    CONTEXT: { icon: MessageSquareText, color: "text-blue-600" },
    MEANING_USE: { icon: Lightbulb, color: "text-amber-600" },
    FORM_TABLE: { icon: Table2, color: "text-violet-600" },
    PRONUNCIATION_NOTES: { icon: Mic2, color: "text-teal-600" },
    TIMELINE: { icon: CalendarDays, color: "text-cyan-600" },
    EXAMPLES: { icon: PencilLine, color: "text-indigo-600" },
    COMMON_ERRORS: { icon: XCircle, color: "text-red-600" },
    CONTRAST: { icon: Scale, color: "text-orange-600" },
    GUIDED_PRACTICE: { icon: Target, color: "text-green-600" },
    CONTROLLED_PRACTICE: { icon: ClipboardCheck, color: "text-primary" },
    CHECKPOINT: { icon: Flag, color: "text-primary" },
  }

  const meta = sectionMeta[type] ?? { icon: FileText, color: "text-primary" }
  const Icon = meta.icon

  const renderContent = () => {
    switch (type) {
      case "CONTEXT":
        return <ContextBlock content={content} />
      case "MEANING_USE":
        return <MeaningUseBlock content={content} />
      case "FORM_TABLE":
        return <FormTableBlock content={content} />
      case "PRONUNCIATION_NOTES":
        return <PronunciationBlock content={content} />
      case "EXAMPLES":
        return <ExamplesBlock content={content} />
      case "COMMON_ERRORS":
        return <CommonErrorsBlock content={content} />
      default:
        return <pre className="overflow-auto text-xs">{JSON.stringify(content, null, 2)}</pre>
    }
  }

  return (
    <div className="group space-y-4 rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      {title && (
        <h3 className={cn("flex items-center gap-2 text-base font-semibold", meta.color)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
          {title}
        </h3>
      )}
      {renderContent()}
    </div>
  )
}
