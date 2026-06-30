// @atom63/resume — public API.
//
// Two layers ship from this entry:
//   • the document engine — `PaginatedResume`, the MDX primitives, and the pure
//     `packIntoPages` packer — for composing your own chrome, and
//   • `ResumeViewer` — a ready-to-use zoom/pan/print viewer.
// The live MDX editor is the optional `@atom63/resume/editor` subexport; Vite
// plumbing is `@atom63/resume/vite`; styles are `@atom63/resume/styles`.

export {
  Columns,
  Entry,
  Footer,
  Group,
  Header,
  Main,
  Rule,
  resumeMdxComponents,
  Section,
  Sidebar,
} from './document/components'
// Document engine
export { PaginatedResume } from './document/paginated-resume'
export {
  PaginationReportContext,
  ResumeFontFamilyContext,
  usePaginationReport,
  useResumeFontFamily,
} from './document/pagination-context'
// Page geometry (for consumers wiring their own layout)
export { BLOCK_GAP_PX, PAGE } from './geometry'
export type { Block, ColumnKey, PackInput, PackResult } from './pagination/pagination'
// Pure pagination packer
export { packIntoPages } from './pagination/pagination'
// Standalone viewer
export { ResumeViewer } from './viewer/resume-viewer'
export type { ResumeViewerProps } from './viewer/resume-viewer.types'
