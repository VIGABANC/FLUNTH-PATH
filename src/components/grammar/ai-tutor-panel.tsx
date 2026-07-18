"use client"

import { Fragment, useEffect, useRef, useState } from "react"
import { Bot, Send, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TutorMessage {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface AiTutorPanelProps {
  lessonTitle: string
  cefrLevel: string
  activityType?: string
  isGradedCheckpoint?: boolean
  userLanguage?: string
}

export function SafeTutorMessageContent({ content }: { content: string }) {
  return (
    <>
      {content.split(/(\*\*[^*]+\*\*)/g).map((segment, segmentIndex) => {
        const strong = segment.startsWith("**") && segment.endsWith("**")
        const value = strong ? segment.slice(2, -2) : segment

        if (strong) {
          return <strong key={segmentIndex}>{value}</strong>
        }

        return value.split("\n").map((line, lineIndex, lines) => (
          <Fragment key={`${segmentIndex}-${lineIndex}`}>
            {line}
            {lineIndex < lines.length - 1 ? <br /> : null}
          </Fragment>
        ))
      })}
    </>
  )
}

export function AiTutorPanel({
  lessonTitle,
  cefrLevel,
  activityType = "LESSON",
  isGradedCheckpoint = false,
  userLanguage,
}: AiTutorPanelProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      role: "assistant",
      content: `Hi! I'm Alex, your English tutor. I'm here to help you understand **${lessonTitle}**. Ask me anything about the lesson!${isGradedCheckpoint ? "\n\nCheckpoint mode is on. I won't give away answers, but I can explain grammar rules in general." : ""}`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg: TutorMessage = { role: "user", content: input, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/academy/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle,
          cefrLevel,
          activityType,
          isGradedCheckpoint,
          userLanguage,
          question: input,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      })

      const data = await res.json()
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.response ?? "I'm sorry, I couldn't understand that. Could you rephrase?",
          timestamp: new Date(),
        },
      ])
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting. Please try again.",
          timestamp: new Date(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI tutor"
          className={cn(
            "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-xl",
            "bg-primary text-primary-foreground ring-4 ring-primary/25",
            "transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          )}
        >
          <Bot className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50 flex h-[520px] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg shadow-2xl",
            "border bg-card",
            "animate-in slide-in-from-bottom-4 fade-in duration-200 motion-reduce:animate-none",
          )}
        >
          <div className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/20">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">Alex - AI Tutor</div>
              <div className="truncate text-xs opacity-85">
                {lessonTitle} - {cefrLevel}
                {isGradedCheckpoint ? " - Checkpoint" : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
              aria-label="Close AI tutor"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((msg, i) => (
              <div key={`${msg.role}-${i}`} className={cn("flex gap-2", msg.role === "user" && "flex-row-reverse")}>
                {msg.role === "assistant" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    A
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2 leading-relaxed whitespace-pre-wrap",
                    msg.role === "assistant"
                      ? "rounded-tl-none bg-muted text-foreground"
                      : "rounded-tr-none bg-primary text-primary-foreground",
                  )}
                >
                  <span>
                    <SafeTutorMessageContent content={msg.content} />
                  </span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2" role="status" aria-live="polite">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">A</div>
                <div className="flex gap-1 rounded-lg rounded-tl-none bg-muted px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {isGradedCheckpoint && (
            <div className="mx-4 mb-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
              Checkpoint in progress - I cannot share specific answers.
            </div>
          )}

          <div className="flex gap-2 border-t p-3">
            <input
              className="min-h-10 flex-1 rounded-lg bg-muted px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Ask a grammar question..."
              value={input}
              onChange={event => setInput(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey) sendMessage()
              }}
              aria-label="Ask the AI tutor a grammar question"
            />
            <Button size="sm" onClick={sendMessage} disabled={!input.trim() || loading} aria-label="Send tutor question">
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
