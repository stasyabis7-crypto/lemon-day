import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import MobileHero from './MobileHero'
import { MobileRecipes, MobileChallenge } from './MobileBlocks'
import RecipeSheet from './RecipeSheet'
import type { Recipe } from './recipes'
import { PostcardSection, PostcardPreviewSheet } from './Postcards'
import { readPostcardDraft } from './postcardImage'
import { pickLemonMood } from './lemonMoods'
import type { LemonMood } from './lemonMoods'
import lemonDate from './assets/figma-hero/lemon-date-holographic.webp'
import ChallengeSuccess from './ChallengeSuccess'

function App() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  if (!isMobile) return <main className="desktop-notice"><img src={lemonDate} width="200" height="150" alt="A lemon with a 30 November sticker" /><h1>Lemon Day is made for mobile</h1><p>Open Lemon Day on your phone</p></main>
  return <MobilePage />
}

function MobilePage() {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [challenge, setChallenge] = useState<boolean[]>([false, false, false])
  const [draft, setDraft] = useState(readPostcardDraft)
  const [preview, setPreview] = useState(false)
  const [reward, setReward] = useState<LemonMood | null>(null)
  const [completionPending, setCompletionPending] = useState(false)
  const lastMood = useRef<LemonMood['id'] | undefined>(undefined)
  const count = challenge.filter(Boolean).length
  const previousCount = useRef(count)
  const showReward = useCallback(() => {
    const mood = pickLemonMood(lastMood.current)
    lastMood.current = mood.id
    setCompletionPending(false)
    setReward(mood)
  }, [])

  useEffect(() => {
    if (count === 3 && previousCount.current < 3 && !reward) setCompletionPending(true)
    if (count < 3 || reward) setCompletionPending(false)
    previousCount.current = count
  }, [count, reward])
  useEffect(() => {
    try { sessionStorage.setItem('lemon-postcard', JSON.stringify(draft)) } catch { /* The editor still works without storage. */ }
  }, [draft])
  useEffect(() => {
    if (!completionPending || count !== 3 || recipe || preview || reward) return
    const timer = window.setTimeout(showReward, 850)
    return () => window.clearTimeout(timer)
  }, [completionPending, count, recipe, preview, reward, showReward])
  useEffect(() => {
    if (window.location.hash !== '#postcards') return
    const frame = window.requestAnimationFrame(() => document.getElementById('postcards')?.scrollIntoView({ behavior: 'instant' }))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  const closeRecipe = useCallback(() => setRecipe(null), [])
  const closeSuccess = useCallback(() => setReward(null), [])
  const markRecipeMade = useCallback(() => {
    setChallenge(values => values.map((value, index) => index === 0 ? true : value))
    showReward()
  }, [showReward])
  const markKindness = useCallback(() => {
    setChallenge(values => values.map((value, index) => index === 2 ? true : value))
  }, [])
  const openPreview = () => setPreview(true)
  const closePreview = useCallback(() => setPreview(false), [])

  return <>
    <main id="top" className="mobile-site">
      <MobileHero />
      <MobileRecipes onOpen={setRecipe} />
      <PostcardSection draft={draft} onChange={setDraft} onPreview={openPreview} />
      <MobileChallenge values={challenge} onToggle={index => setChallenge(values => values.map((value, i) => i === index ? !value : value))} onCelebrate={showReward} />
    </main>
    {preview && <PostcardPreviewSheet draft={draft} onBack={closePreview} onShared={markKindness} />}
    {recipe && <RecipeSheet recipe={recipe} onClose={closeRecipe} onMade={markRecipeMade} />}
    {reward && <ChallengeSuccess key={reward.id} mood={reward} onClose={closeSuccess} onShared={markKindness} />}
  </>
}

export default App
