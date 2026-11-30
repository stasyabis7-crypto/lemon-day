import type { Recipe } from './recipes'
import { recipes } from './recipes'
import tea from './assets/recipes/tea.webp'
import pasta from './assets/recipes/pasta.webp'
import yogurt from './assets/recipes/yogurt.webp'
import recipesHeading from './assets/recipes/recipes-heading.svg?inline'
import challengeHeading from './assets/recipes/challenge-heading.svg?inline'
import checked from './assets/recipes/checked.svg?inline'
import pastaSticker from './assets/recipes/pasta-sticker.webp'
import yellowSticker from './assets/recipes/yellow-sticker.webp'
import kindnessSticker from './assets/recipes/kindness-sticker.webp'
import lemonTop from './assets/figma-hero/lemon-top.webp'
import lemonLeaf from './assets/figma-hero/lemon-date.webp'
import './MobileBlocks.css'

const photos = { tea, pasta, cups: yogurt }
const buttonLabels = { tea: 'Lemon & ginger tea', pasta: 'Lemon butter pasta', cups: 'No-bake lemon yogurt' }

export function RecipeArtwork({ id }: { id: Recipe['id'] }) {
  return <div className={`recipe-artwork recipe-artwork-${id}`} aria-hidden="true"><div className="recipe-artwork-inner"><img src={photos[id]} alt="" loading="lazy" decoding="async" /></div></div>
}

export function MobileRecipes({ onOpen }: { onOpen: (recipe: Recipe) => void }) {
  return <section className="mobile-recipes" id="choose" aria-labelledby="mobile-recipes-title">
    <span className="recipe-section-anchor" id="recipes" />
    <h2 className="mobile-recipes-title" id="mobile-recipes-title"><img src={recipesHeading} width="353" height="189" alt="What does your day need?" /></h2>
    {recipes.map(recipe => <article className={`mobile-recipe mobile-recipe-${recipe.id}`} key={recipe.id}>
      <div className="mobile-recipe-photo"><RecipeArtwork id={recipe.id} /></div>
      <button className="mobile-recipe-button" type="button" aria-haspopup="dialog" onClick={() => onOpen(recipe)}>{buttonLabels[recipe.id]}</button>
    </article>)}
  </section>
}

export function MobileChallenge({ values, onToggle }: { values: boolean[]; onToggle: (index: number) => void }) {
  const labels = ['Make smth\nlemony', 'Add a touch\nof yellow', 'Share a little\nkindness']
  return <section className="mobile-challenge-shell" aria-labelledby="mobile-challenge-title">
    <div className="mobile-challenge">
      <div className="challenge-citrus challenge-citrus-one" aria-hidden="true"><div><img src={lemonTop} alt="" loading="lazy" /></div></div>
      <div className="challenge-citrus challenge-citrus-two" aria-hidden="true"><div><img src={lemonTop} alt="" loading="lazy" /></div></div>
      <h2 className="mobile-challenge-title" id="mobile-challenge-title"><img src={challengeHeading} width="353" height="189" alt="Add a little light in your day" /></h2>
      <p className="mobile-challenge-caption">Pick anything that you<br />managed to do!</p>
      <div className="mobile-challenge-choices">
        {labels.map((label, index) => <label className="mobile-challenge-choice" key={label}>
          <input type="checkbox" checked={values[index]} onChange={() => onToggle(index)} aria-label={label.replace('\n', ' ')} />
          <span className="challenge-checkbox" aria-hidden="true">{values[index] && <img src={checked} alt="" />}</span>
          <span className="challenge-choice-text">{label}</span>
          {index === 0 && <img className="challenge-sticker challenge-sticker-pasta" src={pastaSticker} alt="" loading="lazy" />}
          {index === 1 && <span className="challenge-sticker-yellow" aria-hidden="true"><img src={yellowSticker} alt="" loading="lazy" /></span>}
          {index === 2 && <img className="challenge-sticker challenge-sticker-kindness" src={kindnessSticker} alt="" loading="lazy" />}
        </label>)}
      </div>
      <div className="challenge-final-leaf" aria-hidden="true"><div><img src={lemonLeaf} alt="" loading="lazy" /></div></div>
    </div>
  </section>
}
