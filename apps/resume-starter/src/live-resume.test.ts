import { describe, expect, it, vi } from 'vitest'
import { ensureResumeDocument, readDraft, writeDraft } from './live-resume'

describe('live resume helpers', () => {
  it('wraps pasted fragments so live previews still paginate', () => {
    expect(ensureResumeDocument('# Jane')).toBe(
      '<ResumeDocument>\n\n<Columns>\n<Main>\n\n# Jane\n\n</Main>\n</Columns>\n\n</ResumeDocument>'
    )
  })

  it('preserves full template structure when only the document wrapper is missing', () => {
    const source = '<Header />\n\n<Columns><Main># Jane</Main></Columns>'
    expect(ensureResumeDocument(source)).toBe(`<ResumeDocument>\n\n${source}\n\n</ResumeDocument>`)
  })

  it('does not double-wrap a complete resume document', () => {
    const source = '<ResumeDocument>\n# Jane\n</ResumeDocument>'
    expect(ensureResumeDocument(source)).toBe(source)
  })

  it('falls back when localStorage cannot be read or written', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error('blocked')
      }),
      setItem: vi.fn(() => {
        throw new Error('blocked')
      }),
    }

    expect(readDraft(storage, 'draft', 'template')).toBe('template')
    expect(() => writeDraft(storage, 'draft', 'next')).not.toThrow()
  })
})
