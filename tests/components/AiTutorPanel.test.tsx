import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SafeTutorMessageContent } from '@/components/grammar/ai-tutor-panel'

describe('SafeTutorMessageContent', () => {
  it('renders tutor emphasis and line breaks without injecting HTML', () => {
    const { container } = render(
      <p>
        <SafeTutorMessageContent content={'Use **present simple** here.\n<img src=x onerror=alert(1) />'} />
      </p>,
    )

    expect(screen.getByText('present simple')).toBeInTheDocument()
    expect(container.querySelector('strong')?.textContent).toBe('present simple')
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('<img src=x onerror=alert(1) />')
  })
})
