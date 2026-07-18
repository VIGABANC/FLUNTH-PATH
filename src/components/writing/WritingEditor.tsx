'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, useState, useCallback } from 'react'

interface WritingEditorProps {
  taskId: string
  mode?: 'practice' | 'exam'
  initialContent?: any
  minimumWords?: number | null
  recommendedMinutes?: number | null
  onSubmit: (data: { plainText: string; tiptapJson: any; timeUsedSeconds: number; draftId?: string }) => void
}

export function WritingEditor({ taskId, mode = 'practice', initialContent, minimumWords, recommendedMinutes, onSubmit }: WritingEditorProps) {
  const [timeUsed, setTimeUsed] = useState(0)
  const [focusMode, setFocusMode] = useState(false)
  const [planningText, setPlanningText] = useState('')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'offline' | 'error'>('idle')
  const [draftId, setDraftId] = useState<string | undefined>(undefined)
  const [localRevision, setLocalRevision] = useState(0)

  const DRAFT_KEY = `fluentpath_draft_${taskId}`

  // Recover local draft if no initial content provided
  const loadDraft = () => {
    if (typeof window !== 'undefined' && !initialContent) {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch (e) {
          console.error("Failed to parse draft", e)
        }
      }
    }
    return initialContent || ''
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable rich formatting in exam mode
        heading: mode === 'exam' ? false : undefined,
        bulletList: mode === 'exam' ? false : undefined,
        orderedList: mode === 'exam' ? false : undefined,
        blockquote: mode === 'exam' ? false : undefined,
        codeBlock: mode === 'exam' ? false : undefined,
        bold: mode === 'exam' ? false : undefined,
        italic: mode === 'exam' ? false : undefined,
        strike: mode === 'exam' ? false : undefined,
      }),
      Placeholder.configure({
        placeholder: 'Start writing your response here...',
      }),
      CharacterCount.configure({
        limit: null,
      })
    ],
    content: loadDraft(),
    editorProps: {
      attributes: {
        class: 'prose max-w-none focus:outline-none min-h-[400px] border-none p-4 bg-transparent resize-none',
        spellcheck: mode === 'exam' ? 'false' : 'true'
      }
    }
  })

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeUsed(t => t + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Autosave
  const saveDraft = useCallback(async () => {
    if (editor && typeof window !== 'undefined') {
      const json = editor.getJSON()
      const plainText = editor.getText()
      localStorage.setItem(DRAFT_KEY, JSON.stringify(json))
      setLastSaved(new Date())
      setSaveStatus('saving')
      const nextRevision = localRevision + 1
      setLocalRevision(nextRevision)
      try {
        const response = await fetch('/api/writing/draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskId,
            plainText,
            tiptapJson: json,
            localRevision: nextRevision,
          }),
        })
        if (!response.ok) throw new Error('Draft save failed')
        const data = await response.json()
        setDraftId(data.draft?.id)
        setLastSaved(new Date(data.draft?.lastSavedAt ?? Date.now()))
        setSaveStatus('saved')
      } catch (error) {
        console.warn('Server draft save failed; local recovery draft retained.', error)
        setSaveStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error')
      }
    }
  }, [editor, DRAFT_KEY, localRevision, taskId])

  useEffect(() => {
    if (!editor) return
    const interval = setInterval(() => {
      void saveDraft()
    }, 10000) // Autosave every 10 seconds
    return () => clearInterval(interval)
  }, [editor, saveDraft])

  // Save on blur
  useEffect(() => {
    if (!editor) return
    const handleBlur = () => void saveDraft()
    editor.on('blur', handleBlur)
    return () => {
      editor.off('blur', handleBlur)
    }
  }, [editor, saveDraft])

  useEffect(() => {
    if (!editor) return
    const handleBeforeUnload = () => {
      const json = editor.getJSON()
      localStorage.setItem(DRAFT_KEY, JSON.stringify(json))
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [editor, DRAFT_KEY])

  if (!editor) {
    return null
  }

  const handleSubmit = async () => {
    await saveDraft() // final save
    const plainText = editor.getText()
    const tiptapJson = editor.getJSON()
    // Clear draft on submit
    localStorage.removeItem(DRAFT_KEY)
    onSubmit({ plainText, tiptapJson, timeUsedSeconds: timeUsed, draftId })
  }

  const words = editor.storage.characterCount.words()
  const characters = editor.storage.characterCount.characters()
  const plainText = editor.getText()
  const paragraphs = plainText.split(/\n\s*\n/).filter(p => p.trim().length > 0).length
  const targetProgress = minimumWords ? Math.min(100, Math.round((words / minimumWords) * 100)) : null
  const remainingSeconds = recommendedMinutes ? Math.max(0, (recommendedMinutes * 60) - timeUsed) : null

  return (
    <div className={`flex flex-col gap-4 ${focusMode ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : ''}`}>
      {/* Header Toolbar */}
      <div className="flex justify-between items-center bg-slate-100 p-3 rounded-lg border shadow-sm">
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
          <div className="flex flex-col">
            <span>Words: {words}</span>
            <span className="text-xs text-slate-500">Chars: {characters} | Paragraphs: {paragraphs}</span>
            {minimumWords ? (
              <span className="text-xs text-slate-500">Target: {minimumWords} ({targetProgress}%)</span>
            ) : null}
          </div>
          <div className="flex flex-col border-l border-slate-300 pl-4">
            <span className="text-lg font-bold text-slate-900">
              {Math.floor(timeUsed / 60).toString().padStart(2, '0')}:{(timeUsed % 60).toString().padStart(2, '0')}
            </span>
            <span className="text-xs text-slate-500">
              {saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'offline'
                  ? 'Offline draft saved locally'
                  : saveStatus === 'error'
                    ? 'Local recovery saved'
                    : lastSaved ? `Saved ${lastSaved.toLocaleTimeString()}` : 'Not saved yet'}
            </span>
            {remainingSeconds !== null ? (
              <span className="text-xs text-slate-500">
                Target time left: {Math.floor(remainingSeconds / 60)}:{(remainingSeconds % 60).toString().padStart(2, '0')}
              </span>
            ) : null}
          </div>
          {mode === 'exam' && (
            <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-red-200">
              Exam Mode
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFocusMode(!focusMode)}
            className="text-slate-600 hover:bg-slate-200 px-3 py-2 rounded font-medium transition text-sm"
          >
            {focusMode ? 'Exit Focus' : 'Focus Mode'}
          </button>
          <button
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded font-medium transition shadow-sm"
          >
            Submit for Assessment
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-1 items-stretch">
        {/* Planning Space (Practice Mode Only) */}
        {mode === 'practice' && !focusMode && (
          <div className="w-1/3 flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700">Planning Space</label>
            <textarea
              className="flex-1 w-full p-4 border rounded-xl bg-amber-50/50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono"
              placeholder="Jot down your ideas, outlines, and vocabulary here..."
              value={planningText}
              onChange={e => setPlanningText(e.target.value)}
            />
          </div>
        )}

        {/* Editor Area */}
        <div className={`flex-1 border rounded-xl shadow-sm bg-white overflow-hidden flex flex-col ${focusMode ? 'max-w-4xl mx-auto w-full' : ''}`}>
          <div className="flex-1 overflow-y-auto">
            <EditorContent editor={editor} className="h-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
