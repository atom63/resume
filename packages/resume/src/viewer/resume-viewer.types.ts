import type { ComponentType } from 'react'

export interface ResumeViewerProps {
  /** Compiled MDX component for the document (rendered as <Content />). */
  Content: ComponentType
  /** Override the MDX component map; defaults to resumeMdxComponents. */
  components?: Record<string, ComponentType<unknown>>
  /** Font-family hint; a change re-measures/re-paginates. */
  fontFamily?: string
  /** Whether this viewer owns global print + keyboard shortcuts. Default true. */
  isActive?: boolean
  /** Suggested PDF filename (becomes document.title during print). */
  pdfFilename?: string
  /** Called after a successful copy-to-clipboard (host shows its own toast). */
  onCopy?: () => void
  /** Called when copy-to-clipboard fails. */
  onError?: (error: unknown) => void
  /** Extra className on the root element. */
  className?: string
}
