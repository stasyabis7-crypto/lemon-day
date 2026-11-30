import type { Recipe } from './recipes'
import { useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'motion/react'
import { useBlockReveal, useRecipeRoll } from './blockMotion'
import { recipes } from './recipes'
import tea from './assets/web/recipes/tea.webp'
import pasta from './assets/web/recipes/pasta.webp'
import yogurt from './assets/web/recipes/yogurt.webp'
import recipesHeading from './assets/recipes/recipes-heading.svg?inline'
import challengeHeading from './assets/recipes/challenge-heading.svg?inline'
import checked from './assets/recipes/checked.svg?inline'
import pastaSticker from './assets/web/recipes/pasta-sticker.webp'
import yellowSticker from './assets/web/recipes/yellow-sticker.webp'
import kindnessSticker from './assets/web/recipes/kindness-sticker.webp'
import lemonTop from './assets/web/hero/lemon-top.webp'
import lemonLeaf from './assets/web/hero/lemon-date.webp'
import './MobileBlocks.css'

const photos = { tea, pasta, cups: yogurt }
const buttonLabels = { tea: 'Lemon & ginger tea', pasta: 'Lemon butter pasta', cups: 'No-bake lemon yogurt' }

export function RecipeArtwork({ id, fadeIn = false }: { id: Recipe['id']; fadeIn?: boolean }) {
  const [ready, setReady] = useState(false)
  return <div className={`recipe-artwork recipe-artwork-${id}`} data-fade={fadeIn} data-ready={ready} aria-hidden="true"><div className="recipe-artwork-inner"><img src={photos[id]} alt="" loading={fadeIn ? 'eager' : 'lazy'} decoding="async" onLoad={() => setReady(true)} /></div></div>
}

export function MobileRecipes({ onOpen }: { onOpen: (recipe: Recipe) => void }) {
  const reveal = useBlockReveal()
  return <section className="mobile-recipes" id="choose" aria-labelledby="mobile-recipes-title">
    <span className="recipe-section-anchor" id="recipes" />
    <motion.h2 className="mobile-recipes-title" id="mobile-recipes-title" {...reveal}><img src={recipesHeading} width="353" height="189" alt="What does your day need?" /></motion.h2>
    {recipes.map((recipe, index) => <RecipeCard recipe={recipe} direction={index === 1 ? -1 : 1} onOpen={onOpen} key={recipe.id} />)}
  </section>
}

function RecipeCard({ recipe, direction, onOpen }: { recipe: Recipe; direction: number; onOpen: (recipe: Recipe) => void }) {
  const photo = useRef<HTMLDivElement>(null)
  const roll = useRecipeRoll(direction, photo)
  const reveal = useBlockReveal(.08)
  return <article className={`mobile-recipe mobile-recipe-${recipe.id}`}>
    <div className="mobile-recipe-photo" ref={photo}><motion.div className="mobile-recipe-roll" {...roll}><RecipeArtwork id={recipe.id} /></motion.div></div>
    <motion.button className="mobile-recipe-button" type="button" aria-haspopup="dialog" onClick={() => onOpen(recipe)} {...reveal} whileTap={{ scale: .96 }}>{buttonLabels[recipe.id]}</motion.button>
  </article>
}

export function MobileChallenge({ values, onToggle, onCelebrate }: { values: boolean[]; onToggle: (index: number) => void; onCelebrate: () => void }) {
  const reveal = useBlockReveal()
  const reduce = useReducedMotion()
  const count = values.filter(Boolean).length
  const labels = ['Make smth\nlemony', 'Add a touch\nof yellow', 'Share a little\nkindness']
  return <section className="mobile-challenge-shell" aria-labelledby="mobile-challenge-title">
    <div className="mobile-challenge">
      <div className="challenge-citrus challenge-citrus-one" aria-hidden="true"><div><img src={lemonTop} alt="" loading="lazy" /></div></div>
      <div className="challenge-citrus challenge-citrus-two" aria-hidden="true"><div><img src={lemonTop} alt="" loading="lazy" /></div></div>
      <motion.h2 className="mobile-challenge-title" id="mobile-challenge-title" {...reveal}><img src={challengeHeading} width="353" height="189" alt="Add a little light in your day" /></motion.h2>
      <motion.p className="mobile-challenge-caption" {...reveal}>Pick anything that you<br />managed to do!</motion.p>
      <div className="mobile-challenge-choices">
        {labels.map((label, index) => <motion.label className="mobile-challenge-choice" data-checked={values[index]} key={label} {...reveal} whileTap={{ scale: .97 }}>
          <input type="checkbox" checked={values[index]} onChange={() => onToggle(index)} aria-label={label.replace('\n', ' ')} />
          <span className="challenge-checkbox" aria-hidden="true">{values[index] && <img src={checked} alt="" />}</span>
          <span className="challenge-choice-text">{label}</span>
          {index === 0 && <img className="challenge-sticker challenge-sticker-pasta" src={pastaSticker} alt="" loading="lazy" />}
          {index === 1 && <span className="challenge-sticker-yellow" aria-hidden="true"><img src={yellowSticker} alt="" loading="lazy" /></span>}
          {index === 2 && <img className="challenge-sticker challenge-sticker-kindness" src={kindnessSticker} alt="" loading="lazy" />}
        </motion.label>)}
      </div>
      <div className="challenge-progress" role="progressbar" aria-label="Your little sunshine progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={count} aria-valuetext={`${count} of 3 little things completed`}><motion.span initial={false} animate={{ width: `${count / 3 * 100}%` }} transition={{ duration: reduce ? 0 : .55, ease: [.2, .7, .2, 1] }} /></div>
      {count === 3 ? <button className="challenge-progress-count challenge-reward-link" type="button" onClick={onCelebrate}>3 of 3 · See your mood</button> : <p className="challenge-progress-count" aria-live="polite">{count} of 3</p>}
      <div className="challenge-final-leaf" aria-hidden="true"><div><img src={lemonLeaf} alt="" loading="lazy" /></div></div>
    </div>
  </section>
}
