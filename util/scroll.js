import OverlayScrollbars from 'overlayscrollbars'
import { useEffect } from 'react'

// The page scrolls inside OverlayScrollbars' viewport (set up in
// pages/_app.js), not the document, so page scrolling goes through here.
function pageScroller() {
  return OverlayScrollbars(document.body)?.getElements('viewport') ?? document.scrollingElement
}

// Runs `callback` with the scroll position every time the page scrolls. To stop
// listening, call the function this returns.
export function onPageScroll(callback) {
  const onScroll = ({ target }) => {
    // OverlayScrollbars also scrolls hidden elements of its own.
    if (target === pageScroller()) callback(target.scrollTop)
  }
  // Scroll events don't bubble, so `true` is needed to hear them from window.
  window.addEventListener('scroll', onScroll, true)
  return () => window.removeEventListener('scroll', onScroll, true)
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

let cancelRunning = () => {}

// Scrolls the page by `distance` px over `duration` ms, replacing any scroll
// still running. Stepped per frame rather than OverlayScrollbars' own scroll(),
// which stops at the page height measured when it starts, so it can't follow a
// page that grows mid-scroll. Any wheel, touch or key press cancels it.
export function scrollPageBy(distance, duration) {
  cancelRunning()
  const scroller = pageScroller()
  const from = scroller.scrollTop
  if (duration <= 0) {
    scroller.scrollTop = from + distance
    return
  }

  let cancelled = false
  const interrupts = ['wheel', 'touchstart', 'keydown']
  const cancel = () => {
    cancelled = true
    interrupts.forEach((type) => window.removeEventListener(type, cancel))
  }
  interrupts.forEach((type) => window.addEventListener(type, cancel, { passive: true }))
  cancelRunning = cancel

  const start = performance.now()
  const step = (now) => {
    if (cancelled) return
    const t = Math.min((now - start) / duration, 1)
    scroller.scrollTop = from + distance * easeInOut(t)
    if (t < 1) requestAnimationFrame(step)
    else cancel()
  }
  requestAnimationFrame(step)
}

// OverlayScrollbars misses size changes from CSS transitions, so re-measure it
// whenever `ref` resizes.
export function useScrollbarsFollow(ref) {
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      document.querySelectorAll('.os-host').forEach((host) => OverlayScrollbars(host)?.update(true))
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
}

// How close to the right edge, in px, the cursor has to be to grow the scrollbar.
// The area you can press, in globals.css, is the same width.
const NEAR_SCROLLBAR = 24

// Adds `near-scrollbar` to the body while the cursor is close to the page's
// scrollbar, and makes the mouse wheel work on top of it.
export function usePageScrollbar() {
  useEffect(() => {
    const setNear = (near) => document.body.classList.toggle('near-scrollbar', near)
    const onMove = (event) => {
      setNear(event.pointerType === 'mouse' && event.clientX > window.innerWidth - NEAR_SCROLLBAR)
    }
    const onLeave = () => setNear(false)
    // The scrollbar sits outside the scrolling area, so the wheel does nothing
    // on it by default.
    const onWheel = (event) => {
      // Ctrl + wheel zooms the page.
      if (event.ctrlKey || !event.target.closest('body > .os-scrollbar')) return
      pageScroller().scrollTop += event.deltaY
    }

    const root = document.documentElement
    window.addEventListener('pointermove', onMove)
    window.addEventListener('wheel', onWheel, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('wheel', onWheel)
      root.removeEventListener('pointerleave', onLeave)
      setNear(false)
    }
  }, [])
}
