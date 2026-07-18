'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

type Props = {
  text: string
  disabled?: boolean
  onWordClick: (word: string, sentence: string, rect: DOMRect) => void
  onSelection: (text: string, sentence: string, rect: DOMRect, offsets?: { startIndex: number; endIndex: number }) => void
  onSelectionClear: () => void
}

export default function ClickableText({ text, disabled = false, onWordClick, onSelection, onSelectionClear }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isSelecting, setIsSelecting] = useState(false)

  // Split text into paragraphs and sentences.
  // Using a simple regex to split sentences, keeping the punctuation attached.
  const paragraphs = useMemo(() => {
    return text.split('\n\n').map(p => p.trim()).filter(Boolean).map(p => {
      // Split by . ! ? followed by space or end of string, capturing the punctuation
      const sentenceRegex = /[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g;
      const sentences = p.match(sentenceRegex) || [p];

      return sentences.map(s => {
        const sentenceText = s.trim();
        // Split sentence into words and punctuation
        const wordRegex = /([a-zA-Z0-9'-]+)|([^a-zA-Z0-9'-]+)/g;
        const tokens = sentenceText.match(wordRegex) || [];

        return {
          text: sentenceText,
          tokens: tokens.map(t => ({
            text: t,
            isWord: /[a-zA-Z0-9]/.test(t)
          }))
        }
      })
    })
  }, [text])

  useEffect(() => {
    const handleSelectionChange = () => {
      if (disabled) return

      const selection = window.getSelection()
      if (!selection || selection.isCollapsed || !selection.toString().trim()) {
        setIsSelecting(false)
        onSelectionClear()
        return
      }

      // Check if selection is inside our container
      if (containerRef.current && containerRef.current.contains(selection.anchorNode)) {
        setIsSelecting(true)
      }
    }

    const handleMouseUp = () => {
      if (disabled) return

      const selection = window.getSelection()
      if (!selection || selection.isCollapsed) return

      const selectedText = selection.toString().trim()
      if (!selectedText || !containerRef.current?.contains(selection.anchorNode)) return

      // Find the sentence containing the selection
      let sentence = selectedText
      let currentNode = selection.anchorNode

      // Traverse up to find the sentence wrapper
      while (currentNode && currentNode !== containerRef.current) {
        if (currentNode.nodeType === Node.ELEMENT_NODE) {
          const el = currentNode as HTMLElement;
          if (el.getAttribute('data-sentence')) {
            sentence = el.getAttribute('data-sentence') || selectedText
            break;
          }
        }
        currentNode = currentNode.parentNode
      }

      // Get bounding rect for positioning popup
      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      const sentenceStart = text.indexOf(sentence)
      const selectionStartInSentence = sentence.indexOf(selectedText)
      const offsets = sentenceStart >= 0 && selectionStartInSentence >= 0
        ? {
            startIndex: sentenceStart + selectionStartInSentence,
            endIndex: sentenceStart + selectionStartInSentence + selectedText.length,
          }
        : undefined

      // Only trigger if selection is meaningful (e.g., more than just one tiny word)
      // Actually, phrase selection implies more than 1 word or a longer phrase
      if (selectedText.includes(' ') || selectedText.length > 5) {
        onSelection(selectedText, sentence, rect, offsets)
      }
    }

    document.addEventListener('selectionchange', handleSelectionChange)
    document.addEventListener('mouseup', handleMouseUp)
    // For touch devices
    document.addEventListener('touchend', handleMouseUp)

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange)
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('touchend', handleMouseUp)
    }
  }, [disabled, onSelection, onSelectionClear, text])

  const handleWordClick = (e: React.MouseEvent<HTMLSpanElement>, word: string, sentence: string) => {
    if (disabled || isSelecting) return
    e.preventDefault()
    e.stopPropagation()

    // Clear selection if any
    window.getSelection()?.removeAllRanges()

    const rect = e.currentTarget.getBoundingClientRect()
    onWordClick(word, sentence, rect)
  }

  return (
    <div
      ref={containerRef}
      className={`prose prose-lg dark:prose-invert max-w-none space-y-6 text-foreground/90 ${disabled ? 'select-none' : 'select-text'}`}
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      {paragraphs.map((sentences, pIdx) => (
        <p key={pIdx} className="leading-relaxed">
          {sentences.map((s, sIdx) => (
            <span key={sIdx} data-sentence={s.text} className="relative group/sentence">
              {s.tokens.map((token, tIdx) => (
                token.isWord && !disabled ? (
                  <span
                    key={tIdx}
                    onClick={(e) => handleWordClick(e, token.text, s.text)}
                    className="cursor-pointer transition-colors duration-150 hover:bg-primary/20 hover:text-primary rounded-sm px-[1px]"
                  >
                    {token.text}
                  </span>
                ) : (
                  <span key={tIdx}>{token.text}</span>
                )
              ))}
              {' '}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}
