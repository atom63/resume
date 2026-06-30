// packages/resume/src/document/pagination-context.tsx
import { createContext, useContext } from 'react'

/** PaginatedResume reports its computed page count up to the host (ResumeViewer). */
export const PaginationReportContext = createContext<((pageCount: number) => void) | null>(null)

export function usePaginationReport(): (pageCount: number) => void {
  const report = useContext(PaginationReportContext)
  return report ?? (() => {})
}
