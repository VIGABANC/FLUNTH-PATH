'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { GraduationCap, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { completeOnboarding } from './actions'

const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const
const levels = ['A1', 'A2', 'B1', 'B2', 'UNSURE'] as const
const skillNames = ['grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking'] as const

type OnboardingState = {
  learningGoal: string
  targetCefrLevel: string
  studyGoalMinutes: string
  languagePref: string
  nativeLanguage: string
  explanationPref: string
  pronunciationPref: string
  ieltsType: string
  ieltsBandTarget: string
  targetIeltsDate: string
  studyDays: string[]
  reminderTime: string
  interfaceTheme: string
  selfAssessment: Record<(typeof skillNames)[number], string>
}

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<OnboardingState>({
    learningGoal: 'IMPROVE_GENERAL',
    targetCefrLevel: 'B2',
    studyGoalMinutes: '20',
    languagePref: 'NONE',
    nativeLanguage: '',
    explanationPref: 'ENGLISH_FIRST',
    pronunciationPref: 'MIXED',
    ieltsType: 'NONE',
    ieltsBandTarget: '6',
    targetIeltsDate: '',
    studyDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    reminderTime: '18:00',
    interfaceTheme: 'system',
    selfAssessment: {
      grammar: 'UNSURE',
      vocabulary: 'UNSURE',
      reading: 'UNSURE',
      listening: 'UNSURE',
      writing: 'UNSURE',
      speaking: 'UNSURE',
    },
  })

  const update = (key: keyof OnboardingState, value: string | string[]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const updateSelfAssessment = (skill: (typeof skillNames)[number], value: string) => {
    setForm((current) => ({
      ...current,
      selfAssessment: { ...current.selfAssessment, [skill]: value },
    }))
  }

  const toggleDay = (day: string) => {
    setForm((current) => ({
      ...current,
      studyDays: current.studyDays.includes(day)
        ? current.studyDays.filter((candidate) => candidate !== day)
        : [...current.studyDays, day],
    }))
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4 py-12 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full mix-blend-multiply filter blur-3xl"></div>
        <div className="absolute -bottom-[10%] -left-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full mix-blend-multiply filter blur-3xl"></div>
      </div>

      <div className="w-full max-w-2xl space-y-8 rounded-3xl bg-card p-8 md:p-12 shadow-xl border border-border relative z-10">
        <div className="space-y-4 text-center">
          <div className="flex items-center justify-center mb-6">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
               <GraduationCap className="text-primary h-8 w-8" />
             </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome to FluentPath</h1>
          <p className="text-base text-muted-foreground">
            Step {step} of 4: {['Goals', 'Preferences', 'Self-assessment', 'Plan'][step - 1]}
          </p>
          <div className="h-2 w-full max-w-sm mx-auto overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all duration-500 ease-in-out" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        </div>

        <form action={completeOnboarding} className="space-y-8">
          <HiddenFields form={form} />

          {step === 1 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <SelectField
                label="What is your primary goal?"
                value={form.learningGoal}
                onChange={(value) => update('learningGoal', value)}
                options={[
                  ['IMPROVE_GENERAL', 'Improve general English'],
                  ['REACH_A2', 'Reach A2'],
                  ['REACH_B1', 'Reach B1'],
                  ['REACH_B2', 'Reach B2'],
                  ['PREPARE_IELTS_5_5', 'Prepare for IELTS 5.5'],
                  ['PREPARE_IELTS_6_PLUS', 'Prepare for IELTS 6+'],
                  ['IMPROVE_GRAMMAR', 'Improve grammar'],
                  ['IMPROVE_VOCABULARY', 'Improve vocabulary'],
                  ['IMPROVE_READING', 'Improve reading'],
                  ['IMPROVE_WRITING', 'Improve writing'],
                  ['IMPROVE_LISTENING', 'Improve listening'],
                  ['IMPROVE_SPEAKING', 'Improve speaking'],
                  ['PROFESSIONAL_ENGLISH', 'Professional English'],
                ]}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectField
                  label="Target CEFR level"
                  value={form.targetCefrLevel}
                  onChange={(value) => update('targetCefrLevel', value)}
                  options={[
                    ['A2', 'A2 (Elementary)'],
                    ['B1', 'B1 (Intermediate)'],
                    ['B2', 'B2 (Upper Intermediate)'],
                  ]}
                />
                <SelectField
                  label="Daily study target"
                  value={form.studyGoalMinutes}
                  onChange={(value) => update('studyGoalMinutes', value)}
                  options={[
                    ['10', 'Light (10 mins)'],
                    ['20', 'Steady (20 mins)'],
                    ['30', 'Focused (30 mins)'],
                    ['45', 'Intensive (45 mins)'],
                    ['60', 'Deep work (60 mins)'],
                  ]}
                />
              </div>
              <div className="pt-4">
                <Button type="button" className="w-full py-6 text-base font-semibold" onClick={() => setStep(2)}>
                  Continue <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectField
                  label="Translation support"
                  value={form.languagePref}
                  onChange={(value) => update('languagePref', value)}
                  options={[
                    ['NONE', 'English only (Recommended)'],
                    ['ARABIC', 'Arabic support'],
                    ['FRENCH', 'French support'],
                    ['BOTH', 'Arabic and French'],
                  ]}
                />
                <Field label="Native language (optional)">
                  <Input value={form.nativeLanguage} onChange={(event) => update('nativeLanguage', event.target.value)} placeholder="e.g. Arabic, French" />
                </Field>
                <SelectField
                  label="Explanation style"
                  value={form.explanationPref}
                  onChange={(value) => update('explanationPref', value)}
                  options={[
                    ['ENGLISH_FIRST', 'English first (Immersion)'],
                    ['BILINGUAL', 'Bilingual (Balanced)'],
                    ['TRANSLATION_FIRST', 'Translation first'],
                  ]}
                />
                <SelectField
                  label="Accent preference"
                  value={form.pronunciationPref}
                  onChange={(value) => update('pronunciationPref', value)}
                  options={[
                    ['MIXED', 'Mixed (Global)'],
                    ['BRITISH', 'British (UK)'],
                    ['AMERICAN', 'American (US)'],
                  ]}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" className="w-1/3 py-6 font-semibold" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-2 h-5 w-5" /> Back
                </Button>
                <Button type="button" className="w-2/3 py-6 text-base font-semibold" onClick={() => setStep(3)}>
                  Continue <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 mb-6 text-sm text-primary">
                Your self-assessment helps us tailor the diagnostic. The final placement score is calculated from server-side exams.
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {skillNames.map((skill) => (
                  <SelectField
                    key={skill}
                    label={`${skill[0].toUpperCase()}${skill.slice(1)} level`}
                    value={form.selfAssessment[skill]}
                    onChange={(value) => updateSelfAssessment(skill, value)}
                    options={levels.map((level) => [level, level === 'UNSURE' ? 'Not sure' : level])}
                  />
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" className="w-1/3 py-6 font-semibold" onClick={() => setStep(2)}>
                  <ArrowLeft className="mr-2 h-5 w-5" /> Back
                </Button>
                <Button type="button" className="w-2/3 py-6 text-base font-semibold" onClick={() => setStep(4)}>
                  Continue <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <SelectField
                label="IELTS track (Optional)"
                value={form.ieltsType}
                onChange={(value) => update('ieltsType', value)}
                options={[
                  ['NONE', 'Not preparing for IELTS yet'],
                  ['ACADEMIC', 'Academic'],
                  ['GENERAL_TRAINING', 'General Training'],
                ]}
              />
              
              {form.ieltsType !== 'NONE' && (
                <div className="grid gap-4 sm:grid-cols-2 bg-muted p-4 rounded-xl">
                  <Field label="Target IELTS band">
                    <Input
                      type="number"
                      min="4"
                      max="9"
                      step="0.5"
                      value={form.ieltsBandTarget}
                      onChange={(event) => update('ieltsBandTarget', event.target.value)}
                    />
                  </Field>
                  <Field label="Target test date">
                    <Input
                      type="date"
                      value={form.targetIeltsDate}
                      onChange={(event) => update('targetIeltsDate', event.target.value)}
                    />
                  </Field>
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-foreground font-semibold">Study days</Label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {days.map((day) => {
                    const isSelected = form.studyDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`rounded-xl border p-3 text-xs font-semibold transition-all duration-200 flex flex-col items-center gap-1 ${
                          isSelected ? 'border-primary bg-primary text-primary-foreground shadow-sm scale-[1.02]' : 'bg-card text-muted-foreground hover:bg-muted border-border'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-4 w-4 mb-1" />}
                        {day}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Daily reminder time">
                  <Input
                    type="time"
                    value={form.reminderTime}
                    onChange={(event) => update('reminderTime', event.target.value)}
                  />
                </Field>
                <SelectField
                  label="Interface theme"
                  value={form.interfaceTheme}
                  onChange={(value) => update('interfaceTheme', value)}
                  options={[
                    ['system', 'System Default'],
                    ['light', 'Light Mode'],
                    ['dark', 'Dark Mode'],
                  ]}
                />
              </div>

              <div className="rounded-xl border border-border bg-muted/50 p-4 text-sm">
                <p className="font-semibold text-foreground flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> Next Step: Placement Test</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Grammar, Vocabulary, and Reading will be estimated from a versioned diagnostic. Other skills remain
                  unassessed until you complete their modules.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" className="w-1/3 py-6 font-semibold" onClick={() => setStep(3)}>
                  <ArrowLeft className="mr-2 h-5 w-5" /> Back
                </Button>
                <Button type="submit" className="w-2/3 py-6 text-base font-semibold" disabled={form.studyDays.length === 0}>
                  Complete Setup
                </Button>
              </div>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  )
}

function HiddenFields({ form }: { form: OnboardingState }) {
  return (
    <>
      <input type="hidden" name="learningGoal" value={form.learningGoal} />
      <input type="hidden" name="targetCefrLevel" value={form.targetCefrLevel} />
      <input type="hidden" name="studyGoalMinutes" value={form.studyGoalMinutes} />
      <input type="hidden" name="languagePref" value={form.languagePref} />
      <input type="hidden" name="nativeLanguage" value={form.nativeLanguage} />
      <input type="hidden" name="explanationPref" value={form.explanationPref} />
      <input type="hidden" name="pronunciationPref" value={form.pronunciationPref} />
      <input type="hidden" name="ieltsType" value={form.ieltsType} />
      <input type="hidden" name="ieltsBandTarget" value={form.ieltsBandTarget} />
      <input type="hidden" name="targetIeltsDate" value={form.targetIeltsDate} />
      <input type="hidden" name="reminderTime" value={form.reminderTime} />
      <input type="hidden" name="interfaceTheme" value={form.interfaceTheme} />
      <input type="hidden" name="selfGrammar" value={form.selfAssessment.grammar} />
      <input type="hidden" name="selfVocabulary" value={form.selfAssessment.vocabulary} />
      <input type="hidden" name="selfReading" value={form.selfAssessment.reading} />
      <input type="hidden" name="selfListening" value={form.selfAssessment.listening} />
      <input type="hidden" name="selfWriting" value={form.selfAssessment.writing} />
      <input type="hidden" name="selfSpeaking" value={form.selfAssessment.speaking} />
      {form.studyDays.map((day) => (
        <input key={day} type="hidden" name="studyDays" value={day} />
      ))}
    </>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-foreground font-semibold">{label}</Label>
      {children}
    </div>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: Array<readonly [string, string]>
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {options.map(([optionValue, label]) => (
          <option key={optionValue} value={optionValue}>
            {label}
          </option>
        ))}
      </select>
    </Field>
  )
}
