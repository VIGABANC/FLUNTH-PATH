"use client"

import { useState } from "react"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface AnswerOption {
  id: string
  text: string
}

export interface Question {
  id: string
  prompt: string
  explanation?: string
  options?: AnswerOption[]
  acceptedAnswers?: Array<{ answerText?: string } | string>
}

export interface ExerciseResult {
  questionId: string
  userAnswer: string
  isCorrect: boolean
  correctedAnswer?: string | null
  explanation?: string | null
}

interface BaseExerciseProps {
  question: Question
  onAnswer: (result: ExerciseResult) => void
  disabled?: boolean
}

async function checkFixedAnswer(questionId: string, userAnswer: string): Promise<ExerciseResult> {
  const response = await fetch('/api/academy/question/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, userAnswer }),
  })

  if (!response.ok) {
    return {
      questionId,
      userAnswer,
      isCorrect: false,
      explanation: 'Could not check this answer. Please try again.',
    }
  }

  return response.json()
}

function ResultPanel({ result }: { result: ExerciseResult | null }) {
  if (!result) return null
  return (
    <div
      className={cn(
        "rounded-xl border p-4 text-sm",
        result.isCorrect
          ? "border-green-300 bg-green-50 text-green-800 dark:bg-green-950/20 dark:text-green-300"
          : "border-red-300 bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-300",
      )}
    >
      <div className="mb-2 flex items-center gap-2 font-semibold">
        {result.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
        {result.isCorrect ? "Correct" : "Review this"}
      </div>
      {!result.isCorrect && result.correctedAnswer ? (
        <p>
          Correct answer: <span className="font-semibold">{result.correctedAnswer}</span>
        </p>
      ) : null}
      {result.explanation ? <p className="mt-2 text-muted-foreground">{result.explanation}</p> : null}
    </div>
  )
}

export function MultipleChoiceExercise({ question, onAnswer, disabled }: BaseExerciseProps) {
  const [selected, setSelected] = useState("")
  const [result, setResult] = useState<ExerciseResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!selected) return
    setLoading(true)
    const checked = await checkFixedAnswer(question.id, selected)
    setResult(checked)
    setLoading(false)
    onAnswer(checked)
  }

  return (
    <div className="space-y-4">
      <p className="font-medium leading-relaxed">{question.prompt}</p>
      <div className="space-y-2">
        {question.options?.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setSelected(option.text)}
            disabled={disabled || !!result}
            className={cn(
              "w-full rounded-xl border-2 px-4 py-3 text-left text-sm transition",
              selected === option.text && !result && "border-primary bg-primary/10 ring-2 ring-primary/20",
              selected !== option.text && !result && "hover:border-primary/60 hover:bg-primary/5",
              result && selected === option.text && result.isCorrect && "border-green-500 bg-green-50",
              result && selected === option.text && !result.isCorrect && "border-red-400 bg-red-50",
            )}
          >
            {option.text}
          </button>
        ))}
      </div>
      {!result ? (
        <Button onClick={handleSubmit} disabled={!selected || disabled || loading} size="sm">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Check answer
        </Button>
      ) : null}
      <ResultPanel result={result} />
    </div>
  )
}

export function TextAnswerExercise({ question, onAnswer, disabled, label = "Type your answer..." }: BaseExerciseProps & { label?: string }) {
  const [value, setValue] = useState("")
  const [result, setResult] = useState<ExerciseResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!value.trim()) return
    setLoading(true)
    const checked = await checkFixedAnswer(question.id, value.trim())
    setResult(checked)
    setLoading(false)
    onAnswer(checked)
  }

  return (
    <div className="space-y-4">
      <p className="font-medium leading-relaxed">{question.prompt}</p>
      <div className="flex gap-2">
        <input
          className="flex h-10 flex-1 rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void handleSubmit()
          }}
          disabled={disabled || !!result || loading}
          placeholder={label}
        />
        {!result ? (
          <Button onClick={handleSubmit} disabled={!value.trim() || disabled || loading} size="sm">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Check
          </Button>
        ) : null}
      </div>
      <ResultPanel result={result} />
    </div>
  )
}

export function WordOrderExercise({ question, onAnswer, disabled }: BaseExerciseProps) {
  const words = question.prompt
    .replace(/^[^:]+:/, '')
    .replace(/[\[\]]/g, '')
    .split(/[\/\s]+/)
    .map((word) => word.trim())
    .filter(Boolean)
  const [available, setAvailable] = useState(words)
  const [chosen, setChosen] = useState<string[]>([])
  const [result, setResult] = useState<ExerciseResult | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    const answer = chosen.join(' ')
    if (!answer) return
    setLoading(true)
    const checked = await checkFixedAnswer(question.id, answer)
    setResult(checked)
    setLoading(false)
    onAnswer(checked)
  }

  return (
    <div className="space-y-4">
      <p className="font-medium">{question.prompt}</p>
      <div className="flex min-h-12 flex-wrap gap-2 rounded-xl border-2 border-dashed p-3">
        {chosen.map((word, index) => (
          <button
            key={`${word}-${index}`}
            type="button"
            disabled={disabled || !!result}
            onClick={() => {
              setChosen(chosen.filter((_, i) => i !== index))
              setAvailable([...available, word])
            }}
            className="rounded-lg bg-primary px-3 py-1 text-sm font-medium text-primary-foreground"
          >
            {word}
          </button>
        ))}
        {chosen.length === 0 ? <span className="text-sm text-muted-foreground">Build your answer here</span> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {available.map((word, index) => (
          <button
            key={`${word}-${index}`}
            type="button"
            disabled={disabled || !!result}
            onClick={() => {
              setAvailable(available.filter((_, i) => i !== index))
              setChosen([...chosen, word])
            }}
            className="rounded-lg border bg-card px-3 py-1 text-sm hover:bg-muted"
          >
            {word}
          </button>
        ))}
      </div>
      {!result ? (
        <Button onClick={submit} disabled={chosen.length === 0 || disabled || loading} size="sm">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Check order
        </Button>
      ) : null}
      <ResultPanel result={result} />
    </div>
  )
}

export interface AiFeedback {
  correctness: 'correct' | 'partially_correct' | 'incorrect'
  learnerAnswer: string
  correctedAnswer: string | null
  errorCategory: string | null
  explanation: string
  rule: string
  originalExample: string
  mistakeBankAction: boolean
  confidence: number
  providerStatus?: 'analysed' | 'unavailable'
}

export function FreeProductionExercise({
  question,
  onAnswer,
  lessonSlug,
  cefrLevel,
  onAiFeedback,
  disabled,
}: BaseExerciseProps & {
  lessonSlug: string
  cefrLevel: string
  onAiFeedback?: (feedback: AiFeedback) => void
}) {
  const [value, setValue] = useState("")
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<AiFeedback | null>(null)

  const handleSubmit = async () => {
    if (!value.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/academy/grade-production', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question.id,
          lessonSlug,
          cefrLevel,
          prompt: question.prompt,
          answer: value,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Feedback failed')
      setFeedback(data.feedback)
      onAiFeedback?.(data.feedback)
      onAnswer({
        questionId: question.id,
        userAnswer: value,
        isCorrect: data.feedback.correctness === 'correct',
        correctedAnswer: data.feedback.correctedAnswer,
        explanation: data.feedback.explanation,
      })
    } catch {
      onAnswer({
        questionId: question.id,
        userAnswer: value,
        isCorrect: false,
        explanation: 'Open answer saved, but AI feedback could not be generated.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="font-medium">{question.prompt}</p>
      <textarea
        className="min-h-32 w-full resize-none rounded-xl border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled || !!feedback || loading}
        placeholder="Write your answer here..."
      />
      {!feedback ? (
        <Button onClick={handleSubmit} disabled={!value.trim() || loading || disabled} size="sm">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Submit for feedback
        </Button>
      ) : null}
      {feedback ? (
        <div className="rounded-xl border bg-muted/40 p-4 text-sm">
          <div className="font-semibold capitalize">{feedback.correctness.replace('_', ' ')}</div>
          <p className="mt-2">{feedback.explanation}</p>
          {feedback.correctedAnswer ? <p className="mt-2">Suggestion: {feedback.correctedAnswer}</p> : null}
          <p className="mt-2 text-xs text-muted-foreground">Provider: {feedback.providerStatus ?? 'analysed'}</p>
        </div>
      ) : null}
    </div>
  )
}

interface ExerciseRendererProps {
  exerciseType: string
  question: Question
  onAnswer: (result: ExerciseResult) => void
  lessonSlug?: string
  cefrLevel?: string
  disabled?: boolean
  onAiFeedback?: (feedback: AiFeedback) => void
}

export function ExerciseRenderer({
  exerciseType,
  question,
  onAnswer,
  lessonSlug,
  cefrLevel,
  disabled,
  onAiFeedback,
}: ExerciseRendererProps) {
  switch (exerciseType) {
    case 'MULTIPLE_CHOICE':
      return <MultipleChoiceExercise question={question} onAnswer={onAnswer} disabled={disabled} />
    case 'WORD_ORDER':
      return <WordOrderExercise question={question} onAnswer={onAnswer} disabled={disabled} />
    case 'FREE_PRODUCTION':
      return (
        <FreeProductionExercise
          question={question}
          onAnswer={onAnswer}
          lessonSlug={lessonSlug ?? ''}
          cefrLevel={cefrLevel ?? 'A1'}
          onAiFeedback={onAiFeedback}
          disabled={disabled}
        />
      )
    case 'ERROR_CORRECTION':
      return <TextAnswerExercise question={question} onAnswer={onAnswer} disabled={disabled} label="Write the corrected sentence..." />
    default:
      return <TextAnswerExercise question={question} onAnswer={onAnswer} disabled={disabled} />
  }
}
