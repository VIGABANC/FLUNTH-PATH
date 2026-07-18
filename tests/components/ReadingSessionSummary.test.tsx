import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ReadingSessionSummary from '@/components/reading/ReadingSessionSummary'

describe('ReadingSessionSummary', () => {
  const mockWords = [
    { word: 'apple', lemma: 'apple', pos: 'noun', definition: 'a fruit' },
    { word: 'run', lemma: 'run', pos: 'verb', definition: 'to move fast' }
  ]

  it('renders correctly with words', () => {
    render(<ReadingSessionSummary words={mockWords} passageSlug="test-slug" cefrLevel="A1" onClose={() => {}} />)

    expect(screen.getByText('Reading Session Summary')).toBeInTheDocument()
    expect(screen.getByText('apple')).toBeInTheDocument()
    expect(screen.getByText('run')).toBeInTheDocument()
  })

  it('allows selecting and deselecting words', () => {
    render(<ReadingSessionSummary words={mockWords} passageSlug="test-slug" cefrLevel="A1" onClose={() => {}} />)

    // Both selected by default
    expect(screen.getByText('2 selected')).toBeInTheDocument()

    // Deselect all
    const toggleAllBtn = screen.getByText('Deselect all')
    fireEvent.click(toggleAllBtn)

    expect(screen.getByText('0 selected')).toBeInTheDocument()

    // Select one
    const checkboxes = screen.getAllByRole('checkbox')
    fireEvent.click(checkboxes[0])

    expect(screen.getByText('1 selected')).toBeInTheDocument()
  })
})
