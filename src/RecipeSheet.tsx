import { useId, useRef } from 'react'
import { useBottomSheet } from './useBottomSheet'
import type { Recipe } from './recipes'
import { RecipeArtwork } from './MobileBlocks'
import './RecipeSheet.css'

export default function RecipeSheet({ recipe, onClose, onMade }: { recipe: Recipe; onClose: () => void; onMade: () => void }) {
  const made = useRef(false)
  const { dialogRef, closing, opened, requestClose, grabProps, panelStyle } = useBottomSheet(() => {
    onClose()
    if (made.current) onMade()
  })
  const titleId = useId()

  return <dialog ref={dialogRef} className="recipe-sheet" id="recipe-sheet" aria-labelledby={titleId} data-sheet-open={opened && !closing} data-closing={closing} onCancel={event => { event.preventDefault(); requestClose() }} onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
    <div className="recipe-sheet-panel" style={panelStyle}>
      <div className="recipe-sheet-grab" {...grabProps}>
        <span className="recipe-sheet-handle" aria-hidden="true" />
        <button className="recipe-sheet-close" type="button" aria-label="Close recipe" autoFocus onClick={requestClose}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      </div>
      <div className="recipe-sheet-scroll">
        <div className="recipe-sheet-intro">
          <p className="recipe-sheet-meta">{recipe.time}<span aria-hidden="true"> · </span>Serves 2</p>
          <h2 id={titleId}>{recipe.title}</h2>
          <p>{recipe.description}</p>
          <div className="recipe-sheet-art"><RecipeArtwork id={recipe.id} fadeIn /></div>
        </div>
        <section className="recipe-sheet-ingredients" aria-label="Ingredients"><h3>What you’ll need</h3><ul>{recipe.ingredients.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section className="recipe-sheet-method" aria-label="Method"><h3>Let’s make it</h3><ol>{recipe.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol></section>
      </div>
      <div className="recipe-sheet-footer"><button type="button" disabled={closing} onClick={() => { made.current = true; requestClose() }}>I made this!</button></div>
    </div>
  </dialog>
}
