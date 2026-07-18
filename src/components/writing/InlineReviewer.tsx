'use client'

import { WritingErrorType } from '@/lib/writing/writing-schema'

interface InlineReviewerProps {
  plainText: string
  errors: WritingErrorType[]
}

export function InlineReviewer({ plainText, errors }: InlineReviewerProps) {
  if (!plainText) return null

  // Sort errors by start position
  const sortedErrors = [...(errors || [])]
    .filter((error) => plainText.slice(error.span.start, error.span.end) === error.original)
    .sort((a, b) => a.span.start - b.span.start)

  const elements: React.ReactNode[] = []
  let currentIndex = 0

  sortedErrors.forEach((error, idx) => {
    // Add text before the error
    if (error.span.start > currentIndex) {
      elements.push(
        <span key={`text-${currentIndex}`}>
          {plainText.slice(currentIndex, error.span.start)}
        </span>
      )
    }

    // Add the error span
    const severityColor =
      error.severity === 'major' ? 'bg-red-200 border-red-400 text-red-900' :
      error.severity === 'moderate' ? 'bg-orange-200 border-orange-400 text-orange-900' :
      'bg-yellow-200 border-yellow-400 text-yellow-900'

    elements.push(
      <span
        key={`err-${idx}`}
        className={`group relative cursor-pointer border-b-2 ${severityColor}`}
        title={error.explanation}
      >
        {plainText.slice(error.span.start, error.span.end)}

        {/* Tooltip on hover */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-slate-800 text-white text-xs rounded p-2 z-10 shadow-lg">
          <div className="font-bold mb-1 capitalize text-blue-300">
            {error.category.replace(/_/g, ' ')}
          </div>
          <div className="mb-1">{error.explanation}</div>
          {error.correction && (
            <div className="mt-2 pt-2 border-t border-slate-600">
              <span className="text-slate-400">Suggestion:</span>{' '}
              <span className="font-mono text-green-300">{error.correction}</span>
            </div>
          )}
          {/* Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
        </div>
      </span>
    )

    currentIndex = Math.max(currentIndex, error.span.end)
  })

  // Add remaining text
  if (currentIndex < plainText.length) {
    elements.push(
      <span key={`text-${currentIndex}`}>
        {plainText.slice(currentIndex)}
      </span>
    )
  }

  return (
    <div className="p-6 bg-white border rounded-xl shadow-sm leading-relaxed whitespace-pre-wrap font-serif text-lg text-gray-800">
      {elements}
    </div>
  )
}
