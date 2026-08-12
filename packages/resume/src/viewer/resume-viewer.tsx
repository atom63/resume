import { MDXProvider } from '@mdx-js/react'
import clsx from 'clsx'
import { ClipboardCopy, Maximize2, Minus, Plus } from 'lucide-react'
import { useRef } from 'react'
import { resumeMdxComponents } from '../document/components'
import {
  PaginationReportContext,
  ResumeFontFamilyContext,
  ResumePageSizeContext,
} from '../document/pagination-context'
// Styles ship via the `@atom63/resume/styles` entry (import it once in your app)
// — NOT self-imported here, so a consumer's token overrides reliably win the
// cascade instead of racing a re-injected copy of the package CSS.
import type { ResumeViewerProps } from './resume-viewer.types'
import { useIsTouchInput } from './use-is-touch-input'
import { useResumeViewport } from './use-resume-viewport'

export function ResumeViewer({
  Content,
  components,
  fontFamily,
  isActive = true,
  pageSize = 'letter',
  pdfFilename,
  onCopy,
  onError,
  className,
  toolbarStart,
  toolbarEnd,
}: ResumeViewerProps) {
  const isTouchInput = useIsTouchInput()
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const mdxComponents = { ...resumeMdxComponents, ...components }

  const {
    pageCount,
    setPageCount,
    effectiveScale,
    isFitToWidth,
    totalHeight,
    geo,
    handleZoomIn,
    handleZoomOut,
    handleActualSize,
    handleFitToWidth,
    requestPrint,
    handleCopyText,
    minScale,
    maxScale,
  } = useResumeViewport({
    scrollRef,
    contentRef,
    isTouchInput,
    isActive,
    pageSize,
    pdfFilename,
    onCopy,
    onError,
  })

  return (
    <div className="resume-viewer">
      {/* Drives the printed paper size; @page can't read a CSS custom property. */}
      <style>{`@page { size: ${geo.cssPageSize}; margin: 0; }`}</style>
      <div className="resume-viewer-toolbar">
        {toolbarStart}
        <span className="resume-viewer-pagecount">
          {pageCount} page{pageCount > 1 ? 's' : ''}
        </span>
        <div className="resume-viewer-controls">
          <button
            aria-label="Fit resume to width"
            aria-pressed={isFitToWidth}
            className={clsx('resume-viewer-btn', isFitToWidth && 'resume-viewer-btn-active')}
            onClick={handleFitToWidth}
            title="Fit to width"
            type="button"
          >
            <Maximize2 className="resume-viewer-icon" />
          </button>
          <div className="resume-viewer-btn-group">
            <button
              aria-label="Zoom out"
              className="resume-viewer-btn"
              disabled={!isFitToWidth && effectiveScale <= minScale}
              onClick={handleZoomOut}
              title="Zoom out"
              type="button"
            >
              <Minus className="resume-viewer-icon" />
            </button>
            <button
              className="resume-viewer-zoom-label"
              onClick={handleActualSize}
              title="Actual size (100%)"
              type="button"
            >
              {Math.round(effectiveScale * 100)}%
            </button>
            <button
              aria-label="Zoom in"
              className="resume-viewer-btn"
              disabled={effectiveScale >= maxScale}
              onClick={handleZoomIn}
              title="Zoom in"
              type="button"
            >
              <Plus className="resume-viewer-icon" />
            </button>
          </div>
          <button
            aria-label="Copy resume text"
            className="resume-viewer-btn"
            // handleCopyText catches its own failures and reports via onError,
            // so discarding the promise here is safe.
            onClick={() => {
              void handleCopyText()
            }}
            title="Copy resume text"
            type="button"
          >
            <ClipboardCopy className="resume-viewer-icon" />
          </button>
          <button
            className="resume-viewer-btn resume-viewer-btn-primary"
            onClick={requestPrint}
            type="button"
          >
            Save to PDF
          </button>
          {toolbarEnd}
        </div>
      </div>

      <div
        className={clsx(
          'resume-viewer-scroll',
          isTouchInput ? 'resume-viewer-scroll-mobile' : 'resume-viewer-scroll-grab',
          className
        )}
        ref={scrollRef}
      >
        <section
          aria-label={
            isTouchInput
              ? 'Resume preview. Drag with one finger to pan, pinch to zoom.'
              : 'Resume preview. Drag to pan, Ctrl+scroll to zoom.'
          }
          className="resume-viewer-stage"
        >
          <div
            className="resume-viewer-page-box"
            style={{
              width: geo.widthPx * effectiveScale,
              height: totalHeight * effectiveScale,
            }}
          >
            <div
              className="resume-viewer-scale-root"
              data-resume-scale-root=""
              style={{
                width: geo.widthPx,
                height: totalHeight,
                transform: effectiveScale === 1 ? undefined : `scale(${effectiveScale})`,
              }}
            >
              <ResumePageSizeContext.Provider value={pageSize}>
                <ResumeFontFamilyContext.Provider value={fontFamily}>
                  <PaginationReportContext.Provider value={setPageCount}>
                    <MDXProvider components={mdxComponents}>
                      <div
                        className="resume-viewer-content"
                        id="resume-print-target"
                        ref={contentRef}
                        style={{ zIndex: 1 }}
                      >
                        <Content />
                      </div>
                    </MDXProvider>
                  </PaginationReportContext.Provider>
                </ResumeFontFamilyContext.Provider>
              </ResumePageSizeContext.Provider>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
