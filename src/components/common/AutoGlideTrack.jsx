import { useEffect, useRef } from "react"

function AutoGlideTrack({
  children,
  speed = 24,
  className = "",
  enabled = true,
}) {
  const containerRef = useRef(null)
  const isInteractingRef = useRef(false)
  const resumeTimeoutRef = useRef(null)
  const posRef = useRef(0)

  useEffect(() => {
    const el = containerRef.current
    if (!el || !enabled) return

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReducedMotion) return

    let rafId = 0
    let lastTime = performance.now()
    posRef.current = el.scrollLeft

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (!isInteractingRef.current) {
        const half = el.scrollWidth / 2
        if (half > 0) {
          posRef.current += speed * dt
          if (posRef.current >= half) {
            posRef.current -= half
          }
          el.scrollLeft = posRef.current
        }
      } else {
        posRef.current = el.scrollLeft
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(rafId)
      if (resumeTimeoutRef.current) {
        clearTimeout(resumeTimeoutRef.current)
      }
    }
  }, [speed, enabled])

  const pauseInteraction = () => {
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current)
    }
    isInteractingRef.current = true
  }

  const scheduleResume = (delay = 450) => {
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current)
    }
    resumeTimeoutRef.current = setTimeout(() => {
      const el = containerRef.current
      if (el) {
        const half = el.scrollWidth / 2
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half
        }
        posRef.current = el.scrollLeft
      }
      isInteractingRef.current = false
    }, delay)
  }

  const handleScroll = () => {
    const el = containerRef.current
    if (!el || !isInteractingRef.current) return
    posRef.current = el.scrollLeft
  }

  return (
    <div
      ref={containerRef}
      onTouchStart={pauseInteraction}
      onTouchEnd={() => scheduleResume(450)}
      onTouchCancel={() => scheduleResume(300)}
      onMouseDown={pauseInteraction}
      onMouseUp={() => scheduleResume(350)}
      onScroll={handleScroll}
      className={`flex overflow-x-auto ${className}`}
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      {children}
    </div>
  )
}

export default AutoGlideTrack
