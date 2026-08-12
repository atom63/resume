import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const viewerCss = readFileSync(join(process.cwd(), 'src/styles/viewer.css'), 'utf8')

describe('resume viewer chrome contract', () => {
  it('exposes independent radius roles for host applications', () => {
    expect(viewerCss).toContain('--rv-control-radius: var(--rv-radius)')
    expect(viewerCss).toContain('--rv-group-radius: calc(var(--rv-radius) + 0.125rem)')
    expect(viewerCss).toContain('--rv-toolbar-radius: calc(var(--rv-radius) + 0.1875rem)')
    expect(viewerCss).toContain('border-radius: var(--rv-control-radius)')
    expect(viewerCss).toContain('border-radius: var(--rv-group-radius)')
  })
})
