import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AccessibleAudioPlayer } from '@/components/listening/AccessibleAudioPlayer'
import { SpeakingStudioClient } from '@/components/speaking/SpeakingStudioClient'

const taskResponse = {
  task: {
    slug: 'ielts-part-1-home',
    title: 'IELTS Speaking Part 1: home',
    cefrLevel: 'B1',
    mode: 'IELTS_PART_1',
    summary: 'Practice a short IELTS interview.',
    currentVersion: {
      prompt: 'Where do you live?',
      preparationSeconds: 0,
      responseSeconds: 120,
      rubricMode: 'ielts_practice',
    },
  },
}

const transcriptOnlyAssessment = {
  assessment: {
    assessmentJson: {
      unofficialNotice: 'This is an AI-generated practice estimate, not an official IELTS result.',
      priorityActions: ['Add one example.'],
      criteria: [
        {
          name: 'Pronunciation',
          bandOrLevelEstimate: null,
          summary: 'Pronunciation not assessed.',
          actions: ['Submit audio to assess pronunciation.'],
        },
      ],
    },
  },
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:phase7')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Phase 7 listening player recovery', () => {
  test('refreshes a signed audio URL after expiration/loading failure', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ signedUrl: 'https://signed.example/one' }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ signedUrl: 'https://signed.example/two' }) })
    vi.stubGlobal('fetch', fetchMock)

    const { container } = render(
      <AccessibleAudioPlayer
        assetId="asset-1"
        segments={[{ id: 'seg-1', startMs: 0, endMs: 1000, text: 'Hello there.', speakerLabel: 'A' }]}
      />
    )

    await screen.findByLabelText('Listening audio player')
    fireEvent.error(container.querySelector('audio')!)
    expect(await screen.findByText(/signed URL may have expired/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /refresh signed audio url/i }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })
})

describe('Phase 7 speaking studio browser flows', () => {
  test('shows microphone denial and keeps transcript-only path available', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => taskResponse,
    }))
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new Error('denied')) },
    })
    vi.stubGlobal('MediaRecorder', class {
      static isTypeSupported() { return true }
    })

    render(<SpeakingStudioClient slug="ielts-part-1-home" />)

    fireEvent.click(await screen.findByRole('button', { name: /start recording/i }))

    expect(await screen.findByText(/Microphone denied/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit for feedback/i })).toBeDisabled()
    fireEvent.change(screen.getByLabelText(/transcript review/i), { target: { value: 'I live near the city centre.' } })
    expect(screen.getByRole('button', { name: /submit for feedback/i })).toBeEnabled()
  })

  test('recovers from interrupted private audio upload without losing the local recording', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/speaking/tasks/')) return { ok: true, json: async () => taskResponse } as Response
      if (url.includes('/api/speaking/upload')) {
        const body = JSON.parse(String(init?.body ?? '{}'))
        if (body.action === 'issue_upload') {
          return {
            ok: true,
            json: async () => ({
              submissionId: 'sub-1',
              signedUploadUrl: 'https://upload.example/signed',
              objectPath: 'user-1/sub-1/recording.webm',
            }),
          } as Response
        }
      }
      if (url === 'https://upload.example/signed') return { ok: false, json: async () => ({}) } as Response
      return { ok: false, json: async () => ({ error: 'unexpected' }) } as Response
    })
    vi.stubGlobal('fetch', fetchMock)
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
    })

    class MockMediaRecorder {
      mimeType = 'audio/webm'
      ondataavailable?: (event: { data: Blob }) => void
      onstop?: () => void
      static isTypeSupported() { return true }
      start() {}
      stop() {
        this.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) })
        this.onstop?.()
      }
    }
    vi.stubGlobal('MediaRecorder', MockMediaRecorder as any)

    render(<SpeakingStudioClient slug="ielts-part-1-home" />)

    fireEvent.click(await screen.findByRole('button', { name: /start recording/i }))
    fireEvent.click(await screen.findByRole('button', { name: /stop/i }))
    await screen.findByText(/local preview duration/i)
    fireEvent.click(screen.getByRole('button', { name: /submit for feedback/i }))

    expect(await screen.findByText(/Upload was interrupted/i)).toBeInTheDocument()
    expect(screen.getByText(/local preview duration/i)).toBeInTheDocument()
  })

  test('uses short-lived private playback URLs after upload and refreshes them after expiry', async () => {
    let playbackCalls = 0
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/speaking/tasks/')) return { ok: true, json: async () => taskResponse } as Response
      if (url.includes('/api/speaking/upload')) {
        const body = JSON.parse(String(init?.body ?? '{}'))
        if (body.action === 'issue_upload') {
          return {
            ok: true,
            json: async () => ({
              submissionId: 'sub-1',
              signedUploadUrl: 'https://upload.example/signed',
              objectPath: 'user-1/sub-1/recording.webm',
            }),
          } as Response
        }
        if (body.action === 'complete_upload') {
          return { ok: true, json: async () => ({ submission: { id: 'sub-1' } }) } as Response
        }
      }
      if (url === 'https://upload.example/signed') return { ok: true, json: async () => ({}) } as Response
      if (url.includes('/api/speaking/submissions/sub-1/playback')) {
        playbackCalls += 1
        return {
          ok: true,
          json: async () => ({
            signedUrl: `https://playback.example/${playbackCalls}`,
            expiresAt: '2026-06-30T12:01:00.000Z',
          }),
        } as Response
      }
      if (url.includes('/assess')) return { ok: true, json: async () => transcriptOnlyAssessment } as Response
      return { ok: false, json: async () => ({ error: 'unexpected' }) } as Response
    })
    vi.stubGlobal('fetch', fetchMock)
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
    })

    class MockMediaRecorder {
      mimeType = 'audio/webm'
      ondataavailable?: (event: { data: Blob }) => void
      onstop?: () => void
      static isTypeSupported() { return true }
      start() {}
      stop() {
        this.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) })
        this.onstop?.()
      }
    }
    vi.stubGlobal('MediaRecorder', MockMediaRecorder as any)

    render(<SpeakingStudioClient slug="ielts-part-1-home" />)

    fireEvent.click(await screen.findByRole('button', { name: /start recording/i }))
    fireEvent.click(await screen.findByRole('button', { name: /stop/i }))
    await screen.findByText(/local preview duration/i)
    fireEvent.click(screen.getByRole('button', { name: /submit for feedback/i }))

    const playback = await screen.findByLabelText(/private cloud recording playback/i)
    expect(playback).toHaveAttribute('src', 'https://playback.example/1')

    fireEvent.error(playback)
    expect(await screen.findByText(/signed playback url may have expired/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /refresh link/i }))

    await waitFor(() => expect(playbackCalls).toBe(2))
    expect(await screen.findByLabelText(/private cloud recording playback/i)).toHaveAttribute('src', 'https://playback.example/2')
  })

  test('displays pronunciation not assessed for transcript-only IELTS feedback', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/speaking/tasks/')) return { ok: true, json: async () => taskResponse } as Response
      if (url.includes('/api/speaking/upload')) return { ok: true, json: async () => ({ submission: { id: 'transcript-sub' } }) } as Response
      if (url.includes('/assess')) return { ok: true, json: async () => transcriptOnlyAssessment } as Response
      return { ok: false, json: async () => ({ error: 'unexpected' }) } as Response
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<SpeakingStudioClient slug="ielts-part-1-home" />)

    fireEvent.change(await screen.findByLabelText(/transcript review/i), {
      target: { value: 'I live near the city centre and I like the transport.' },
    })
    fireEvent.click(screen.getByRole('button', { name: /submit for feedback/i }))

    expect(await screen.findByText('Pronunciation not assessed.')).toBeInTheDocument()
    expect(screen.getByText('not assessed')).toBeInTheDocument()
  })
})
