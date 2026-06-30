import { MDXProvider } from '@mdx-js/react'
import clsx from 'clsx'
import { ClipboardCopy, Maximize2, Minus, Plus } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { resumeMdxComponents } from '../document/components'
import { PaginationReportContext, ResumeFontFamilyContext } from '../document/pagination-context'
import { PAGE, WRAPPER_PADDING_X } from '../geometry'
import '../styles/tokens.css'
import '../styles/document.css'
import '../styles/viewer.css'
import { registerPrintController } from './print'
import type { ResumeViewerProps } from './resume-viewer.types'
import { useIsMobile } from './use-is-mobile'
import {
  clampScrollPosition,
  clampZoom,
  getTouchDistance,
  hasExceededPanThreshold,
  isInteractivePanTarget,
} from './viewport'

const SCALE_STEP = 0.1
const MIN_SCALE = 0.25
const MAX_SCALE = 2
const WHEEL_ZOOM_SENSITIVITY = 0.01
const WHEEL_ZOOM_CAP = 0.03

const clampResumeZoom = (value: number) => clampZoom(value, MIN_SCALE, MAX_SCALE)

function isInputFocused(): boolean {
  const tag = document.activeElement?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA'
}

export function ResumeViewer({
  Content,
  components,
  fontFamily,
  isActive = true,
  pdfFilename,
  onCopy,
  onError,
  className,
}: ResumeViewerProps) {
  const isMobile = useIsMobile()

  // Keep the latest active state readable from global listeners (print/keyboard)
  // without re-registering them, so this viewer only hijacks printing when it's
  // the active view (avoids clashing with other apps' print handlers).
  const isActiveRef = useRef(isActive)
  isActiveRef.current = isActive

  // Set synchronously right before window.print() so the global beforeprint
  // listener knows THIS viewer initiated the print (active state can lag a click).
  const printRequestedRef = useRef(false)
  const requestPrint = useCallback(() => {
    printRequestedRef.current = true
    window.print()
  }, [])

  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const zoomAnchorRef = useRef<{
    pointX: number
    pointY: number
    viewportX: number
    viewportY: number
    prevScale: number
  } | null>(null)
  const [pageCount, setPageCount] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [fitScale, setFitScale] = useState(1)
  const [isFitToWidth, setIsFitToWidth] = useState(true)
  const [, forceRender] = useState(0)
  const dragRef = useRef<{
    startX: number
    startY: number
    scrollX: number
    scrollY: number
  } | null>(null)
  const touchPanRef = useRef<{
    scrollX: number
    scrollY: number
    startX: number
    startY: number
  } | null>(null)
  const pinchRef = useRef<{
    startDistance: number
    startScale: number
  } | null>(null)

  const effectiveScale = isFitToWidth ? fitScale : zoom

  // Refs for stable closures — avoids tearing down/re-registering listeners on every zoom tick
  const effectiveScaleRef = useRef(effectiveScale)
  const isFitToWidthRef = useRef(isFitToWidth)
  const fitScaleRef = useRef(fitScale)
  effectiveScaleRef.current = effectiveScale
  isFitToWidthRef.current = isFitToWidth
  fitScaleRef.current = fitScale

  // Keep zoom synced to fitScale while in fit-to-width mode
  useEffect(() => {
    if (isFitToWidth) setZoom(fitScale)
  }, [isFitToWidth, fitScale])

  // Responsive scaling — compute fit-to-width from the scroll viewport.
  useEffect(() => {
    const viewport = scrollRef.current
    if (!viewport) return

    const updateFitScale = () => {
      const available = Math.max(0, viewport.clientWidth - WRAPPER_PADDING_X)
      setFitScale(clampResumeZoom(Math.min(1, available / PAGE.widthPx)))
    }

    updateFitScale()
    const observer = new ResizeObserver(updateFitScale)
    observer.observe(viewport)
    window.visualViewport?.addEventListener('resize', updateFitScale)

    return () => {
      observer.disconnect()
      window.visualViewport?.removeEventListener('resize', updateFitScale)
    }
  }, [])

  const captureViewportCenter = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    zoomAnchorRef.current = {
      pointX: el.scrollLeft + el.clientWidth / 2,
      pointY: el.scrollTop + el.clientHeight / 2,
      viewportX: el.clientWidth / 2,
      viewportY: el.clientHeight / 2,
      prevScale: effectiveScaleRef.current,
    }
  }, [])

  const handleZoomIn = useCallback(() => {
    captureViewportCenter()
    setIsFitToWidth(false)
    setZoom(prev => clampResumeZoom(prev + SCALE_STEP))
  }, [captureViewportCenter])

  const handleZoomOut = useCallback(() => {
    captureViewportCenter()
    setIsFitToWidth(false)
    setZoom(prev => clampResumeZoom(prev - SCALE_STEP))
  }, [captureViewportCenter])

  const handleActualSize = useCallback(() => {
    captureViewportCenter()
    setIsFitToWidth(false)
    setZoom(1)
  }, [captureViewportCenter])

  const handleFitToWidth = useCallback(() => {
    setIsFitToWidth(true)
  }, [])

  // Ctrl+wheel zoom — rAF-batched for smooth trackpad pinch
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    let pendingDelta = 0
    let rafId = 0
    let lastCursorX = 0
    let lastCursorY = 0

    const flush = () => {
      rafId = 0
      const delta = pendingDelta
      pendingDelta = 0
      const cursorX = lastCursorX
      const cursorY = lastCursorY

      setZoom(prev => {
        const next = clampResumeZoom(prev + delta)
        if (next === prev) return prev
        zoomAnchorRef.current = {
          pointX: el.scrollLeft + cursorX,
          pointY: el.scrollTop + cursorY,
          viewportX: cursorX,
          viewportY: cursorY,
          prevScale: isFitToWidthRef.current ? fitScaleRef.current : prev,
        }
        return next
      })
      setIsFitToWidth(false)
    }

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()

      pendingDelta = Math.max(
        -WHEEL_ZOOM_CAP,
        Math.min(pendingDelta + -e.deltaY * WHEEL_ZOOM_SENSITIVITY, WHEEL_ZOOM_CAP)
      )
      const rect = el.getBoundingClientRect()
      lastCursorX = e.clientX - rect.left
      lastCursorY = e.clientY - rect.top

      if (rafId === 0) {
        rafId = requestAnimationFrame(flush)
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      if (rafId !== 0) cancelAnimationFrame(rafId)
    }
  }, [])

  // Scroll anchoring — adjust scroll position after zoom so the focal point stays put
  useLayoutEffect(() => {
    const anchor = zoomAnchorRef.current
    if (!anchor) return
    const el = scrollRef.current
    if (!el) return

    const ratio = effectiveScale / anchor.prevScale
    el.scrollLeft = anchor.pointX * ratio - anchor.viewportX
    el.scrollTop = anchor.pointY * ratio - anchor.viewportY
    zoomAnchorRef.current = null
  }, [effectiveScale])

  // Print handling — clone-and-hide strategy, gated on this viewer owning the print.
  useEffect(
    () =>
      registerPrintController({
        getTarget: () => contentRef.current,
        getFilename: () => pdfFilename ?? 'resume',
        shouldOwnPrint: () => printRequestedRef.current || isActiveRef.current,
        onAfterPrint: () => {
          printRequestedRef.current = false
          forceRender(n => n + 1)
        },
      }),
    [pdfFilename]
  )

  // Keyboard shortcuts
  useEffect(() => {
    const keyActions: Record<string, () => void> = {
      '+': handleZoomIn,
      '=': handleZoomIn,
      '-': handleZoomOut,
      _: handleZoomOut,
    }
    const modKeyActions: Record<string, () => void> = {
      '0': handleFitToWidth,
      '1': handleActualSize,
      p: requestPrint,
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActiveRef.current || isInputFocused()) return
      const mod = e.ctrlKey || e.metaKey
      const action = mod ? modKeyActions[e.key] : keyActions[e.key]
      if (action) {
        e.preventDefault()
        action()
      }
    }

    globalThis.addEventListener('keydown', handleKeyDown)
    return () => globalThis.removeEventListener('keydown', handleKeyDown)
  }, [handleZoomIn, handleZoomOut, handleFitToWidth, handleActualSize, requestPrint])

  // Click-and-drag panning (hand tool). Mobile uses touch pan + pinch-to-zoom.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const setPanActive = (active: boolean) => {
      if (isMobile) {
        el.dataset.panActive = active ? '' : undefined
      }
    }

    const moveDrag = (clientX: number, clientY: number) => {
      const drag = dragRef.current
      if (!drag) return
      el.scrollLeft = drag.scrollX - (clientX - drag.startX)
      el.scrollTop = drag.scrollY - (clientY - drag.startY)
      clampScrollPosition(el)
    }

    const beginDrag = (clientX: number, clientY: number) => {
      dragRef.current = {
        startX: clientX,
        startY: clientY,
        scrollX: el.scrollLeft,
        scrollY: el.scrollTop,
      }
      setPanActive(true)
      if (!isMobile) {
        el.classList.replace('resume-viewer-scroll-grab', 'resume-viewer-scroll-grabbing')
      }
    }

    const endDrag = () => {
      touchPanRef.current = null
      pinchRef.current = null
      if (!dragRef.current) return
      dragRef.current = null
      setPanActive(false)
      if (!isMobile) {
        el.classList.replace('resume-viewer-scroll-grabbing', 'resume-viewer-scroll-grab')
      }
    }

    const captureZoomAnchor = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect()
      zoomAnchorRef.current = {
        pointX: el.scrollLeft + clientX - rect.left,
        pointY: el.scrollTop + clientY - rect.top,
        viewportX: clientX - rect.left,
        viewportY: clientY - rect.top,
        prevScale: effectiveScaleRef.current,
      }
    }

    const onMouseDown = (e: MouseEvent) => {
      if (isMobile || e.button !== 0) return
      if (isInteractivePanTarget(e.target)) return

      beginDrag(e.clientX, e.clientY)
      e.preventDefault()
    }

    const onMouseMove = (e: MouseEvent) => {
      if (isMobile) return
      moveDrag(e.clientX, e.clientY)
    }

    const onTouchStart = (e: TouchEvent) => {
      if (!isMobile) return

      if (e.touches.length === 2) {
        touchPanRef.current = null
        dragRef.current = null
        const distance = getTouchDistance(e.touches)
        if (distance <= 0) return
        pinchRef.current = {
          startDistance: distance,
          startScale: effectiveScaleRef.current,
        }
        setIsFitToWidth(false)
        return
      }

      if (e.touches.length !== 1 || pinchRef.current) return
      if (isInteractivePanTarget(e.target)) return

      const touch = e.touches[0]
      if (!touch) return
      touchPanRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        scrollX: el.scrollLeft,
        scrollY: el.scrollTop,
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!isMobile) return

      if (pinchRef.current && e.touches.length === 2) {
        const distance = getTouchDistance(e.touches)
        if (distance <= 0 || pinchRef.current.startDistance <= 0) return

        const first = e.touches[0]
        const second = e.touches[1]
        if (!first || !second) return

        const centerX = (first.clientX + second.clientX) / 2
        const centerY = (first.clientY + second.clientY) / 2
        const nextScale = clampResumeZoom(
          pinchRef.current.startScale * (distance / pinchRef.current.startDistance)
        )

        captureZoomAnchor(centerX, centerY)
        setZoom(nextScale)
        setIsFitToWidth(false)
        e.preventDefault()
        return
      }

      const pendingPan = touchPanRef.current
      const touch = e.touches[0]
      if (!pendingPan || !touch) return

      if (!dragRef.current) {
        if (
          !hasExceededPanThreshold(
            pendingPan.startX,
            pendingPan.startY,
            touch.clientX,
            touch.clientY
          )
        ) {
          return
        }

        dragRef.current = {
          startX: pendingPan.startX,
          startY: pendingPan.startY,
          scrollX: pendingPan.scrollX,
          scrollY: pendingPan.scrollY,
        }
        setPanActive(true)
      }

      moveDrag(touch.clientX, touch.clientY)
      e.preventDefault()
    }

    el.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', endDrag)

    if (isMobile) {
      el.addEventListener('touchstart', onTouchStart, { passive: true })
      el.addEventListener('touchmove', onTouchMove, { passive: false })
      el.addEventListener('touchend', endDrag)
      el.addEventListener('touchcancel', endDrag)
    }

    return () => {
      el.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', endDrag)
      delete el.dataset.panActive
      if (isMobile) {
        el.removeEventListener('touchstart', onTouchStart)
        el.removeEventListener('touchmove', onTouchMove)
        el.removeEventListener('touchend', endDrag)
        el.removeEventListener('touchcancel', endDrag)
      }
    }
  }, [isMobile])

  const handleCopyText = async () => {
    const content = contentRef.current
    if (!content) return
    try {
      await navigator.clipboard.writeText(content.innerText)
      onCopy?.()
    } catch (error) {
      onError?.(error)
    }
  }

  const totalHeight = pageCount * PAGE.heightPx + Math.max(0, pageCount - 1) * PAGE.gapPx

  return (
    <div className="resume-viewer">
      <div className="resume-viewer-toolbar">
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
              disabled={!isFitToWidth && effectiveScale <= MIN_SCALE}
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
              disabled={effectiveScale >= MAX_SCALE}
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
            onClick={handleCopyText}
            title="Copy resume text"
            type="button"
          >
            <ClipboardCopy className="resume-viewer-icon" />
          </button>
          <button
            className="resume-viewer-btn resume-viewer-btn-text"
            onClick={requestPrint}
            type="button"
          >
            Save to PDF
          </button>
        </div>
      </div>

      <div
        className={clsx(
          'resume-viewer-scroll',
          isMobile ? 'resume-viewer-scroll-mobile' : 'resume-viewer-scroll-grab',
          className
        )}
        ref={scrollRef}
      >
        <section
          aria-label={
            isMobile
              ? 'Resume preview. Drag with one finger to pan, pinch to zoom.'
              : 'Resume preview. Drag to pan, Ctrl+scroll to zoom.'
          }
          className="resume-viewer-stage"
        >
          <div
            className="resume-viewer-page-box"
            style={{
              width: PAGE.widthPx * effectiveScale,
              height: totalHeight * effectiveScale,
            }}
          >
            <div
              className="resume-viewer-scale-root"
              data-resume-scale-root=""
              style={{
                width: PAGE.widthPx,
                height: totalHeight,
                transform: effectiveScale === 1 ? undefined : `scale(${effectiveScale})`,
              }}
            >
              <ResumeFontFamilyContext.Provider value={fontFamily}>
                <PaginationReportContext.Provider value={setPageCount}>
                  <MDXProvider components={components ?? resumeMdxComponents}>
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
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
