import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import './BottomSheet.css'

export function shouldDismissSheet(distance: number, elapsed: number) {
  return distance >= 90 || (distance > 24 && distance / Math.max(elapsed, 1) > .65)
}

export function useBottomSheet(onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeTimer = useRef(0)
  const closingRef = useRef(false)
  const pointer = useRef<{ y: number; time: number } | null>(null)
  const [closing, setClosing] = useState(false)
  const [opened, setOpened] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [drag, setDrag] = useState(0)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const bodyOverflow = document.body.style.overflow
    const htmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    dialog.showModal()
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => setOpened(true))
    })
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(closeTimer.current)
      if (dialog.open) dialog.close()
      document.body.style.overflow = bodyOverflow
      document.documentElement.style.overflow = htmlOverflow
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  const requestClose = () => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(onClose, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320)
  }
  const grabProps = {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if ((event.target as HTMLElement).closest('button') || closingRef.current) return
      pointer.current = { y: event.clientY, time: performance.now() }
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      if (pointer.current) setDrag(Math.max(0, event.clientY - pointer.current.y))
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const start = pointer.current
      pointer.current = null
      setDragging(false)
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
      if (start && shouldDismissSheet(Math.max(0, event.clientY - start.y), performance.now() - start.time)) requestClose()
      else setDrag(0)
    },
    onPointerCancel() { pointer.current = null; setDragging(false); setDrag(0) },
  }
  const panelStyle = {
    transform: opened && !closing ? `translateY(${drag}px)` : 'translateY(calc(100% + 2px))',
    transition: dragging ? 'none' : undefined,
  } as CSSProperties
  return { dialogRef, closing, opened, requestClose, grabProps, panelStyle }
}
