'use client'

import type { IeltsQuestion } from '@/lib/ielts/types'

type QuestionWithoutKey = Omit<IeltsQuestion, 'answerKey'>

type Props = {
  question: QuestionWithoutKey
  value: unknown
  onChange: (value: unknown) => void
  disabled?: boolean
}

const tfng = ['TRUE', 'FALSE', 'NOT GIVEN']
const yng = ['YES', 'NO', 'NOT GIVEN']

export function QuestionRenderer({ question, value, onChange, disabled }: Props) {
  const id = `ielts-${question.id}`

  if (question.type === 'MULTIPLE_CHOICE_MULTIPLE') {
    const options = question.options ?? []
    const selected = Array.isArray(value) ? value.map(String) : []
    return (
      <fieldset className="space-y-3" aria-describedby={`${id}-instructions`}>
        <legend className="font-semibold">{question.number}. {question.prompt}</legend>
        <p id={`${id}-instructions`} className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="grid gap-2">
          {options.map(option => {
            const checked = selected.includes(option.value)
            return (
              <label key={option.value} className="flex min-h-11 items-start gap-3 rounded-md border border-border bg-background p-3 text-sm">
                <input
                  type="checkbox"
                  name={`${id}-${option.value}`}
                  value={option.value}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onChange(checked ? selected.filter(item => item !== option.value) : [...selected, option.value])}
                  className="mt-1"
                />
                <span><strong>{option.value}</strong> {option.label}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
    )
  }

  if (question.type === 'MULTIPLE_CHOICE' || question.type === 'MATCHING_FEATURES' || question.type === 'MATCHING_SENTENCE_ENDINGS' || question.type === 'MATCHING_HEADINGS') {
    const options = question.options ?? question.headings ?? []
    return (
      <fieldset className="space-y-3" aria-describedby={`${id}-instructions`}>
        <legend className="font-semibold">{question.number}. {question.prompt}</legend>
        <p id={`${id}-instructions`} className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="grid gap-2">
          {options.map(option => (
            <label key={option.value} className="flex min-h-11 items-start gap-3 rounded-md border border-border bg-background p-3 text-sm">
              <input
                type="radio"
                name={id}
                value={option.value}
                checked={value === option.value}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="mt-1"
              />
              <span><strong>{option.value}</strong> {option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  if (question.type === 'TRUE_FALSE_NOT_GIVEN' || question.type === 'YES_NO_NOT_GIVEN') {
    const options = question.type === 'TRUE_FALSE_NOT_GIVEN' ? tfng : yng
    return (
      <fieldset className="space-y-3" aria-describedby={`${id}-instructions`}>
        <legend className="font-semibold">{question.number}. {question.prompt}</legend>
        <p id={`${id}-instructions`} className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="flex flex-wrap gap-2">
          {options.map(option => (
            <button
              key={option}
              type="button"
              disabled={disabled}
              aria-pressed={value === option}
              onClick={() => onChange(option)}
              className={`min-h-11 rounded-md border px-3 text-sm font-semibold transition-colors ${value === option ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:bg-muted'}`}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  if (question.type === 'MATCHING' || question.type === 'MATCHING_INFORMATION') {
    const answers = (value && typeof value === 'object' ? value : {}) as Record<string, string>
    const slots = question.prompt.includes('speaker') || question.prompt.includes('Speaker')
      ? ['Speaker 1', 'Speaker 2']
      : ['A', 'B']
    return (
      <fieldset className="space-y-3" aria-describedby={`${id}-instructions`}>
        <legend className="font-semibold">{question.number}. {question.prompt}</legend>
        <p id={`${id}-instructions`} className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {slots.map(slot => (
            <label key={slot} className="grid gap-1 text-sm font-medium">
              <span>{slot}</span>
              <select
                disabled={disabled}
                value={answers[slot] ?? ''}
                onChange={event => onChange({ ...answers, [slot]: event.target.value })}
                className="min-h-11 rounded-md border border-border bg-background px-3"
              >
                <option value="">Choose</option>
                {(question.options ?? []).map(option => <option key={option.value} value={option.value}>{option.value} - {option.label}</option>)}
              </select>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  if (question.type === 'PLAN_MAP_DIAGRAM_LABELLING' || question.type === 'PLAN_LABELLING' || question.type === 'MAP_LABELLING' || question.type === 'DIAGRAM_LABELLING') {
    return (
      <fieldset className="space-y-3" aria-describedby={`${id}-instructions`}>
        <legend className="font-semibold">{question.number}. {question.prompt}</legend>
        <p id={`${id}-instructions`} className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative aspect-video rounded-md border border-border bg-muted" role="img" aria-label={question.imageData?.title ?? 'IELTS plan diagram'}>
            <div className="absolute inset-x-0 top-3 text-center text-sm font-semibold">{question.imageData?.title}</div>
            <div className="absolute bottom-4 left-1/2 h-10 w-28 -translate-x-1/2 rounded border border-border bg-background text-center text-xs leading-10">Entrance</div>
            <div className="absolute left-6 top-16 h-16 w-24 rounded border border-border bg-background text-center text-xs leading-[4rem]">Cafe</div>
            <div className="absolute right-8 top-10 h-16 w-28 rounded border border-border bg-background text-center text-xs leading-[4rem]">Library</div>
            {question.imageData?.labels.map(label => (
              <button
                key={label.id}
                type="button"
                disabled={disabled}
                aria-pressed={value === label.id}
                onClick={() => onChange(label.id)}
                className={`absolute grid h-9 w-9 place-items-center rounded-full border text-sm font-bold ${value === label.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                style={{ left: `${label.x}%`, top: `${label.y}%` }}
              >
                {label.id}
              </button>
            ))}
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {(question.imageData?.landmarks ?? []).map(item => <li key={item}>- {item}</li>)}
          </ul>
        </div>
      </fieldset>
    )
  }

  if (question.type === 'TABLE_COMPLETION') {
    return (
      <div className="space-y-3">
        <label htmlFor={id} className="block font-semibold">{question.number}. {question.prompt}</label>
        <p className="text-sm text-muted-foreground">{question.instructions}</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {(question.rows ?? []).map((row, index) => (
                <tr key={index}>
                  {Object.values(row).map((cell, cellIndex) => <td key={cellIndex} className="border border-border p-2">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AnswerInput id={id} value={String(value ?? '')} onChange={onChange} disabled={disabled} />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <label htmlFor={id} className="block font-semibold">{question.number}. {question.prompt}</label>
      <p className="text-sm text-muted-foreground">{question.instructions}</p>
      <AnswerInput id={id} value={String(value ?? '')} onChange={onChange} disabled={disabled} />
    </div>
  )
}

function AnswerInput({ id, value, onChange, disabled }: { id: string; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return (
    <input
      id={id}
      disabled={disabled}
      value={value}
      onChange={event => onChange(event.target.value)}
      autoComplete="off"
      className="min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  )
}
