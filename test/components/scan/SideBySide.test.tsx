import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { sampleMatched, sampleMissing, samplePosting, sampleResume } from '@/components/scan/sample'
import { SideBySide } from '@/components/scan/SideBySide'

describe('SideBySide', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    })
    Element.prototype.scrollTo = vi.fn()
  })

  it('marks covered keywords in both pages and lists the missing ones', () => {
    const { container } = render(
      <SideBySide posting={samplePosting} resume={sampleResume} matched={sampleMatched} missing={sampleMissing} />
    )

    const posting = container.querySelector<HTMLElement>('[data-page="posting"]')!
    const resume = container.querySelector<HTMLElement>('[data-page="resume"]')!

    expect(within(posting).getAllByText('React')).toHaveLength(3)
    expect(within(posting).getAllByText('GraphQL')[0]).toHaveAttribute('data-status', 'missing')
    expect(resume.querySelectorAll('mark[data-target]')).toHaveLength(sampleMatched.length)
    expect(within(resume).getByText('Not on your resume yet')).toBeInTheDocument()
    expect(within(resume).getByText('Playwright')).toBeInTheDocument()
  })

  it('still shows the scan when the resume is no longer saved', () => {
    render(<SideBySide posting={samplePosting} resume={null} matched={['React']} missing={[]} />)
    expect(screen.getByText(/isn't saved any more/)).toBeInTheDocument()
    expect(screen.getByText('On your resume')).toBeInTheDocument()
  })

  it('finds a keyword from the list', async () => {
    render(<SideBySide posting={samplePosting} resume={sampleResume} matched={sampleMatched} missing={sampleMissing} scroll finder />)
    const button = screen.getByRole('button', { name: /GraphQL/ })
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
  })
})
