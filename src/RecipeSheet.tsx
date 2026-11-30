import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import type { Recipe } from './recipes'
import { RecipeArtwork } from './MobileBlocks'
import './RecipeSheet.css'

export function shouldDismissSheet(distance: number, elapsed: number) {
  return distance >= 90 || (distance > 24 && distance / Math.max(elapsed, 1) > .65)
}

export default function RecipeSheet({ recipe, onClose, onMade }: { recipe: Recipe; onClose: () => void; onMade: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeTimer = useRef(0)
  const closingRef = useRef(false)
  const pointer = useRef<{ y: number; time: number } | null>(null)
  const [closing, setClosing] = useState(false)
  const [drag, setDrag] = useState(0)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const bodyOverflow = document.body.style.overflow
    const htmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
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
    closeTimer.current = window.setTimeout(onClose, 180)
  }
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button') || closingRef.current) return
    pointer.current = { y: event.clientY, time: performance.now() }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pointer.current) setDrag(Math.max(0, event.clientY - pointer.current.y))
  }
  const pointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointer.current
    pointer.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (start && shouldDismissSheet(Math.max(0, event.clientY - start.y), performance.now() - start.time)) requestClose()
    else setDrag(0)
  }

  return <dialog ref={dialogRef} className="recipe-sheet" id="recipe-sheet" aria-labelledby={titleId} data-closing={closing} onCancel={event => { event.preventDefault(); requestClose() }} onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
    <div className="recipe-sheet-panel" style={{ transform: `translateY(${drag}px)`, '--sheet-drag-offset': `${drag}px` } as CSSProperties}>
      <div className="recipe-sheet-grab" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={() => { pointer.current = null; setDrag(0) }}>
        <span className="recipe-sheet-handle" aria-hidden="true" />
        <button className="recipe-sheet-close" type="button" aria-label="Close recipe" autoFocus onClick={requestClose}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      </div>
      <div className="recipe-sheet-scroll">
        <div className="recipe-sheet-intro">
          <p className="recipe-sheet-meta">{recipe.time}<span aria-hidden="true"> · </span>Serves 2</p>
          <h2 id={titleId}>{recipe.title}</h2>
          <p>{recipe.description}</p>
          <div className="recipe-sheet-art"><RecipeArtwork id={recipe.id} /></div>
        </div>
        <section className="recipe-sheet-ingredients" aria-label="Ingredients"><h3>What you’ll need</h3><ul>{recipe.ingredients.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section className="recipe-sheet-method" aria-label="Method"><h3>Let’s make it</h3><ol>{recipe.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol></section>
      </div>
      <div className="recipe-sheet-footer"><button type="button" disabled={closing} onClick={() => { onMade(); requestClose() }}>I made this!</button></div>
    </div>
  </dialog>
}
