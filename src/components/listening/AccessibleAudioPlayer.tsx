'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RefreshCw, RotateCcw, SkipBack } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Segment = {
  id: string
  startMs: number
  endMs: number
  text: string
  speakerLabel?: string | null
}

export function AccessibleAudioPlayer({
  assetId,
  segments,
}: {
  assetId: string
  segments: Segment[]
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [src, setSrc] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(false)
  const [currentMs, setCurrentMs] = useState(0)
  const [durationMs, setDurationMs] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [captionSrc, setCaptionSrc] = useState('')

  const loadSignedAudio = useCallback(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    fetch(`/api/listening/audio/${assetId}`)
      .then(async res => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.error ?? 'Audio is unavailable.')
        if (!cancelled) setSrc(data.signedUrl)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [assetId])

  useEffect(() => loadSignedAudio(), [loadSignedAudio])

  useEffect(() => {
    const lines = ['WEBVTT', '', ...segments.flatMap((segment, index) => [
      String(index + 1),
      `${formatVttTime(segment.startMs)} --> ${formatVttTime(segment.endMs)}`,
      `${segment.speakerLabel ? `${segment.speakerLabel}: ` : ''}${segment.text}`,
      '',
    ])]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/vtt' }))
    setCaptionSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [segments])

  const activeSegment = useMemo(() => {
    return segments.find(segment => currentMs >= segment.startMs && currentMs <= segment.endMs) ?? segments[0]
  }, [currentMs, segments])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.playbackRate = speed
  }, [speed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!audioRef.current || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.code === 'Space') {
        event.preventDefault()
        void togglePlay()
      }
      if (event.key === 'ArrowLeft') audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5)
      if (event.key === 'ArrowRight') audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + 5)
      if (event.key.toLowerCase() === 'r') replaySentence()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  async function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      await audio.play()
      setPlaying(true)
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  function replaySentence() {
    const audio = audioRef.current
    if (!audio || !activeSegment) return
    audio.currentTime = activeSegment.startMs / 1000
    void audio.play()
    setPlaying(true)
  }

  function refreshSignedUrl() {
    loadSignedAudio()
  }

  if (loading) {
    return <div className="rounded-lg border border-border bg-muted p-4 text-sm text-muted-foreground" role="status">Loading private audio...</div>
  }

  if (error) {
    return (
      <div className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert">
        <p>{error}</p>
        <Button type="button" variant="outline" onClick={refreshSignedUrl} aria-label="Refresh signed audio URL">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh audio
        </Button>
      </div>
    )
  }

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4" aria-label="Listening audio player">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={event => setDurationMs(Math.round(event.currentTarget.duration * 1000))}
        onTimeUpdate={event => setCurrentMs(Math.round(event.currentTarget.currentTime * 1000))}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onError={() => setError('Audio could not be loaded. The signed URL may have expired.')}
      >
        {captionSrc && <track kind="captions" src={captionSrc} srcLang="en" label="English captions" default />}
      </audio>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={togglePlay} aria-label={playing ? 'Pause audio' : 'Play audio'}>
          {playing ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Button type="button" variant="outline" onClick={replaySentence} aria-label="Replay current sentence">
          <RotateCcw className="mr-2 h-4 w-4" />
          Replay sentence
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5)
          }}
          aria-label="Seek back five seconds"
        >
          <SkipBack className="mr-2 h-4 w-4" />
          5s
        </Button>
        <div className="ml-auto flex items-center gap-1 rounded-lg border border-border bg-background p-1" aria-label="Playback speed">
          {[0.75, 1, 1.25].map(value => (
            <button
              key={value}
              type="button"
              onClick={() => setSpeed(value)}
              className={`min-h-9 rounded-md px-3 text-sm font-medium transition-colors ${speed === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              aria-pressed={speed === value}
            >
              {value}x
            </button>
          ))}
        </div>
      </div>

      <label className="block text-sm font-medium">
        Seek
        <input
          className="mt-2 w-full accent-primary"
          type="range"
          min={0}
          max={durationMs || 1}
          value={currentMs}
          onChange={event => {
            const next = Number(event.target.value)
            setCurrentMs(next)
            if (audioRef.current) audioRef.current.currentTime = next / 1000
          }}
          aria-valuetext={`${Math.round(currentMs / 1000)} seconds`}
        />
      </label>

      <div className="rounded-lg bg-muted p-3" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Captions</p>
        <p className="mt-1 text-sm leading-6">
          {activeSegment?.speakerLabel && <span className="font-semibold">{activeSegment.speakerLabel}: </span>}
          {activeSegment?.text}
        </p>
      </div>
    </section>
  )
}

function formatVttTime(ms: number) {
  const hours = Math.floor(ms / 3_600_000)
  const minutes = Math.floor((ms % 3_600_000) / 60_000)
  const seconds = Math.floor((ms % 60_000) / 1000)
  const millis = ms % 1000
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`
}
