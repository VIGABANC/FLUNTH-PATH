'use client'

import { useEffect, useRef, useState } from 'react'
import { Headphones, Loader2, Mic, RefreshCw, RotateCcw, ShieldCheck, Square, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Task = {
  slug: string
  title: string
  cefrLevel: string
  mode: string
  summary: string
  currentVersion: {
    prompt: string
    preparationSeconds: number
    responseSeconds: number
    imageUrl?: string | null
    rubricMode: string
  }
}

const MAX_BYTES = 25 * 1024 * 1024

export function SpeakingStudioClient({ slug }: { slug: string }) {
  const [task, setTask] = useState<Task | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [permissionState, setPermissionState] = useState<'idle' | 'granted' | 'denied' | 'unsupported'>('idle')
  const [recording, setRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [durationMs, setDurationMs] = useState(0)
  const [submissionId, setSubmissionId] = useState('')
  const [retentionDays, setRetentionDays] = useState(30)
  const [transcript, setTranscript] = useState('')
  const [uploading, setUploading] = useState(false)
  const [assessment, setAssessment] = useState<any>(null)
  const [playbackUrl, setPlaybackUrl] = useState('')
  const [playbackExpiresAt, setPlaybackExpiresAt] = useState('')
  const [playbackLoading, setPlaybackLoading] = useState(false)
  const [playbackError, setPlaybackError] = useState('')
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const startedAt = useRef(0)
  const chunks = useRef<Blob[]>([])

  useEffect(() => {
    let cancelled = false
    fetch(`/api/speaking/tasks/${slug}`)
      .then(async res => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Could not load speaking task.')
        if (!cancelled) setTask(data.task)
      })
      .catch((err: Error) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [slug])

  async function startRecording() {
    setError('')
    setAssessment(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setPermissionState('unsupported')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      setPermissionState('granted')
      chunks.current = []
      const recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm' })
      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunks.current.push(event.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop())
        const blob = new Blob(chunks.current, { type: recorder.mimeType || 'audio/webm' })
        if (blob.size > MAX_BYTES) {
          setError('Recording is too large. Please try a shorter answer.')
          return
        }
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        setDurationMs(Date.now() - startedAt.current)
        setRecording(false)
      }
      mediaRecorder.current = recorder
      startedAt.current = Date.now()
      recorder.start(1000)
      setRecording(true)
    } catch {
      setPermissionState('denied')
      setError('Microphone permission was denied. You can still paste a transcript, but pronunciation will not be assessed.')
    }
  }

  function stopRecording() {
    mediaRecorder.current?.stop()
  }

  function resetRecording() {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioBlob(null)
    setAudioUrl('')
    setDurationMs(0)
    setSubmissionId('')
    setAssessment(null)
    setPlaybackUrl('')
    setPlaybackExpiresAt('')
    setPlaybackError('')
  }

  async function refreshPlaybackUrl(targetSubmissionId = submissionId) {
    if (!targetSubmissionId) return
    setPlaybackLoading(true)
    setPlaybackError('')
    try {
      const res = await fetch(`/api/speaking/submissions/${targetSubmissionId}/playback`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not create private playback link.')
      setPlaybackUrl(data.signedUrl)
      setPlaybackExpiresAt(data.expiresAt ?? '')
    } catch (err: any) {
      setPlaybackUrl('')
      setPlaybackExpiresAt('')
      setPlaybackError(err.message ?? 'Private playback is unavailable. Please refresh the signed link.')
    } finally {
      setPlaybackLoading(false)
    }
  }

  async function uploadAndAssess() {
    if (!task) return
    setUploading(true)
    setError('')
    try {
      let currentSubmissionId = submissionId
      if (audioBlob) {
        const issueRes = await fetch('/api/speaking/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'issue_upload',
            taskSlug: slug,
            mimeType: audioBlob.type || 'audio/webm',
            sizeBytes: audioBlob.size,
            durationMs: Math.max(durationMs, 1000),
            consentToRecord: true,
            retentionDays,
          }),
        })
        const issue = await issueRes.json()
        if (!issueRes.ok) throw new Error(issue.error ?? 'Could not prepare private upload.')

        const uploadRes = await fetch(issue.signedUploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': audioBlob.type || 'audio/webm' },
          body: audioBlob,
        })
        if (!uploadRes.ok) throw new Error('Upload was interrupted. Please retry from this screen.')

        const completeRes = await fetch('/api/speaking/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'complete_upload',
            submissionId: issue.submissionId,
            objectPath: issue.objectPath,
            uploadToken: issue.uploadToken,
          }),
        })
        const complete = await completeRes.json()
        if (!completeRes.ok) throw new Error(complete.error ?? 'Could not finalise upload.')
        currentSubmissionId = complete.submission.id
        setSubmissionId(currentSubmissionId)
        await refreshPlaybackUrl(currentSubmissionId)
      }

      if (!currentSubmissionId && transcript.trim()) {
        const transcriptRes = await fetch('/api/speaking/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create_transcript_submission',
            taskSlug: slug,
            transcript: transcript.trim(),
          }),
        })
        const transcriptSubmission = await transcriptRes.json()
        if (!transcriptRes.ok) throw new Error(transcriptSubmission.error ?? 'Could not create transcript-only submission.')
        currentSubmissionId = transcriptSubmission.submission.id
        setSubmissionId(currentSubmissionId)
      }

      const assessRes = await fetch(`/api/speaking/submissions/${currentSubmissionId}/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcriptOverride: transcript.trim() || undefined,
          audioAnalysed: !!audioBlob,
          audioQuality: transcript.toLowerCase().includes('noise') ? 'poor' : 'usable',
        }),
      })
      const assessed = await assessRes.json()
      if (!assessRes.ok) throw new Error(assessed.error ?? 'Assessment failed.')
      setAssessment(assessed.assessment?.assessmentJson)
    } catch (err: any) {
      setError(err.message ?? 'Speaking submission failed.')
    } finally {
      setUploading(false)
    }
  }

  async function deleteAudio() {
    if (!submissionId) return
    const res = await fetch(`/api/speaking/submissions/${submissionId}/delete-audio`, { method: 'POST' })
    if (res.ok) resetRecording()
  }

  if (loading) return <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading Speaking Studio...</div>
  if (!task) return <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error || 'Task not found.'}</div>

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Mic className="h-4 w-4" />
          {task.cefrLevel} - {task.mode.replaceAll('_', ' ')}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{task.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{task.summary}</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Prompt</p>
            <p className="mt-2 whitespace-pre-line text-lg leading-8">{task.currentVersion.prompt}</p>
            {task.currentVersion.imageUrl && (
              <img src={task.currentVersion.imageUrl} alt="Speaking prompt" className="mt-4 aspect-video w-full rounded-lg object-cover" />
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 text-success" />
              <div>
                <h2 className="font-semibold">Private recording</h2>
                <p className="text-sm text-muted-foreground">
                  Recordings are uploaded to private storage, played back only with short-lived signed URLs, and are not available to editors or administrators by default.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!recording ? (
                <Button type="button" onClick={startRecording}>
                  <Mic className="mr-2 h-4 w-4" />
                  Start recording
                </Button>
              ) : (
                <Button type="button" variant="destructive" onClick={stopRecording}>
                  <Square className="mr-2 h-4 w-4" />
                  Stop
                </Button>
              )}
              <Button type="button" variant="outline" onClick={resetRecording} disabled={!audioBlob && !audioUrl}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Re-record
              </Button>
              <label className="ml-auto text-sm">
                Retention
                <select
                  className="ml-2 min-h-10 rounded-md border border-border bg-background px-2"
                  value={retentionDays}
                  onChange={event => setRetentionDays(Number(event.target.value))}
                >
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                </select>
              </label>
            </div>

            {permissionState === 'denied' && <p className="mt-3 text-sm text-destructive">Microphone denied. Use browser settings to allow access, then retry.</p>}
            {permissionState === 'unsupported' && <p className="mt-3 text-sm text-destructive">This browser does not support in-page recording.</p>}
            {recording && <p className="mt-3 text-sm text-success" role="status">Recording... speak naturally in your valid accent; intelligibility is assessed separately from accent identity.</p>}

            {audioUrl && (
              <div className="mt-4 space-y-3">
                <audio controls src={audioUrl} className="w-full" />
                <p className="text-xs text-muted-foreground">Local preview duration: {Math.round(durationMs / 1000)} seconds</p>
              </div>
            )}

            {(submissionId || playbackLoading || playbackError) && (
              <div className="mt-4 rounded-lg border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Headphones className="mt-1 h-4 w-4 text-primary" />
                    <div>
                      <h3 className="text-sm font-semibold">Private cloud playback</h3>
                      <p className="text-xs text-muted-foreground">
                        This uses a short-lived signed URL for your uploaded recording.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => refreshPlaybackUrl()}
                    disabled={!submissionId || playbackLoading}
                  >
                    {playbackLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                    Refresh link
                  </Button>
                </div>
                {playbackUrl && (
                  <div className="mt-3 space-y-2">
                    <audio
                      aria-label="Private cloud recording playback"
                      controls
                      src={playbackUrl}
                      className="w-full"
                      onError={() => {
                        setPlaybackError('Signed playback URL may have expired. Refresh the private playback link.')
                      }}
                    />
                    {playbackExpiresAt && (
                      <p className="text-xs text-muted-foreground">
                        Signed link expires at {new Date(playbackExpiresAt).toLocaleTimeString()}.
                      </p>
                    )}
                  </div>
                )}
                {playbackLoading && <p className="mt-3 text-sm text-muted-foreground" role="status">Preparing private playback...</p>}
                {playbackError && <p className="mt-3 text-sm text-destructive" role="alert">{playbackError}</p>}
              </div>
            )}
          </div>

          <label className="block rounded-lg border border-border bg-card p-5">
            <span className="font-semibold">Transcript review</span>
            <span className="mt-1 block text-sm text-muted-foreground">Correct obvious transcription errors before assessment. If no audio is analysed, pronunciation will display as not assessed.</span>
            <textarea
              aria-label="Transcript review"
              className="mt-3 min-h-32 w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={transcript}
              onChange={event => setTranscript(event.target.value)}
              placeholder="Optional transcript correction or notes..."
            />
          </label>

          {error && <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert">{error}</div>}

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={uploadAndAssess} disabled={uploading || (!audioBlob && !transcript.trim())}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              Submit for feedback
            </Button>
            <Button type="button" variant="outline" onClick={deleteAudio} disabled={!submissionId}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete audio
            </Button>
          </div>
        </div>

        <aside className="space-y-3 rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold">Assessment focus</h2>
          {(task.currentVersion.rubricMode === 'ielts_practice'
            ? ['Fluency and Coherence', 'Lexical Resource', 'Grammatical Range and Accuracy', 'Pronunciation']
            : ['Task Completion', 'Clarity', 'Vocabulary']).map(item => (
            <div key={item} className="rounded-lg bg-muted p-3 text-sm">{item}</div>
          ))}
          <p className="text-xs text-muted-foreground">Pronunciation is estimated only when audio is analysed. A valid accent is never penalised.</p>
        </aside>
      </section>

      {assessment && (
        <section className="space-y-4 rounded-lg border border-border bg-card p-5" aria-label="Speaking feedback">
          <div>
            <h2 className="text-xl font-semibold">Feedback</h2>
            <p className="text-sm text-muted-foreground">{assessment.unofficialNotice}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {assessment.criteria.map((criterion: any) => (
              <div key={criterion.name} className="rounded-lg border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{criterion.name}</h3>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                    {criterion.bandOrLevelEstimate ?? 'not assessed'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{criterion.summary}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {criterion.actions.map((action: string) => <li key={action}>- {action}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-muted p-4">
            <h3 className="font-semibold">Priority actions</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
              {assessment.priorityActions.map((action: string) => <li key={action}>{action}</li>)}
            </ol>
          </div>
        </section>
      )}
    </div>
  )
}
