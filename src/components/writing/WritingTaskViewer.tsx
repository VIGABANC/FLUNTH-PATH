'use client'

import { useState, useEffect } from 'react'
import { WritingEditor } from './WritingEditor'
import { AssessmentResult } from './AssessmentResult'
import { InlineReviewer } from './InlineReviewer'

interface TaskData {
  id: string
  title: string
  prompt: string
  minimumWords?: number
  recommendedMinutes?: number
  testType: string
}

interface WritingTaskViewerProps {
  taskId: string
  onBack: () => void
}

export function WritingTaskViewer({ taskId, onBack }: WritingTaskViewerProps) {
  const [task, setTask] = useState<TaskData | null>(null)
  const [assessment, setAssessment] = useState<any>(null)
  const [submissionData, setSubmissionData] = useState<{ plainText: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [mode, setMode] = useState<'practice' | 'exam'>('practice')
  const [initialDraft, setInitialDraft] = useState<any>(null)

  useEffect(() => {
    Promise.all([
      fetch(`/api/writing/tasks/${taskId}`).then(res => res.json()),
      fetch(`/api/writing/draft?taskId=${encodeURIComponent(taskId)}`).then(res => res.ok ? res.json() : { draft: null }),
    ])
      .then(([taskData, draftData]) => {
        setTask(taskData.task)
        setInitialDraft(draftData.draft?.tiptapJson ?? null)
        setLoading(false)
      })
      .catch((error) => {
        console.error(error)
        setLoading(false)
      })
  }, [taskId])

  const handleSubmit = async ({ plainText, tiptapJson, timeUsedSeconds, draftId }: any) => {
    setSubmitting(true)
    setSubmissionData({ plainText })
    try {
      const idempotencyKey = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${taskId}-${Date.now()}`
      const res = await fetch('/api/writing/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          draftId,
          plainText,
          tiptapJson,
          timeUsedSeconds,
          mode,
          idempotencyKey,
        })
      })
      const data = await res.json()
      if (res.ok) {
        setAssessment(data.assessment)
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (err) {
      console.error(err)
      alert('Failed to submit assessment.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="p-8 text-center text-gray-500">Loading task...</div>
  if (!task) return <div className="p-8 text-center text-red-500">Task not found</div>

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <button
        onClick={onBack}
        className="text-blue-600 hover:underline mb-4 inline-block font-medium"
      >
        &larr; Back to Tasks
      </button>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold">{task.title}</h1>
          <div className="flex gap-2">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
              {task.testType.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        <div className="prose max-w-none mb-6 p-4 bg-gray-50 rounded border border-gray-100 text-gray-800">
          <strong>Prompt:</strong>
          <p className="mt-2 whitespace-pre-wrap">{task.prompt}</p>
        </div>

        {!assessment && !submitting && (
          <div className="mb-4 flex gap-4 items-center">
            <label className="font-semibold text-gray-700 text-sm">Mode:</label>
            <select
              value={mode}
              onChange={e => setMode(e.target.value as 'practice' | 'exam')}
              className="border p-2 rounded text-sm bg-white"
            >
              <option value="practice">Practice (Tools Enabled)</option>
              <option value="exam">Exam (No Tutor, translation or spellcheck)</option>
            </select>
            {mode === 'exam' ? (
              <p className="text-xs text-red-700">
                Exam mode blocks FluentPath assistance. Browser extensions may still need to be disabled separately.
              </p>
            ) : null}
          </div>
        )}
      </div>

      {submitting ? (
        <div className="p-12 text-center bg-white rounded-xl shadow-sm border">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-lg font-medium text-gray-700">AI is evaluating your response...</p>
          <p className="text-sm text-gray-500 mt-2">This usually takes about 5-10 seconds.</p>
        </div>
      ) : assessment ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <AssessmentResult assessment={assessment} />

          <div className="space-y-4">
            <h3 className="text-xl font-bold px-2">Your Annotated Response</h3>
            <InlineReviewer
              plainText={submissionData?.plainText || ''}
              errors={assessment.assessmentJson?.errors || []}
            />
          </div>
        </div>
      ) : (
        <WritingEditor
          taskId={task.id}
          mode={mode}
          initialContent={initialDraft}
          minimumWords={task.minimumWords}
          recommendedMinutes={task.recommendedMinutes}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
