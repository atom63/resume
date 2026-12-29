import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const viewerCss = readFileSync(join(process.cwd(), 'src/styles/viewer.css'), 'utf8')
const editorCss = readFileSync(join(process.cwd(), 'src/editor/editor.css'), 'utf8')

/** Every `scrollbar-color` in a stylesheet, with the selector of its block. */
const bars = (css: string) =>
  [...css.matchAll(/([^{}]*)\{[^{}]*scrollbar-color:([^;]*);/g)].map(([, selector, value]) => ({
    selector: selector.replace(/\/\*[\s\S]*?\*\//g, '').trim(),
    value: value.trim(),
  }))

describe('resume viewer chrome contract', () => {
  it('exposes independent radius roles for host applications', () => {
    expect(viewerCss).toContain('--rv-control-radius: var(--rv-radius)')
    expect(viewerCss).toContain('--rv-group-radius: calc(var(--rv-radius) + 0.125rem)')
    expect(viewerCss).toContain('--rv-toolbar-radius: calc(var(--rv-radius) + 0.1875rem)')
    expect(viewerCss).toContain('border-radius: var(--rv-control-radius)')
    expect(viewerCss).toContain('border-radius: var(--rv-group-radius)')
  })

  // Set on the root only: on a box that scrolls it would beat a host that draws its own bars.
  it.each([
    ['viewer', viewerCss, '.resume-viewer'],
    ['editor', editorCss, '.resume-editor'],
  ])('draws the scrollbars of the %s without a track, from its root', (_, css, root) => {
    const found = bars(css)
    expect(found.map(({ selector }) => selector)).toEqual([root])
    expect(found[0]?.value).toMatch(/ transparent$/)
  })
})
