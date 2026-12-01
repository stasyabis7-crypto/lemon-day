import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { MobileRecipes, MobileChallenge } from './MobileBlocks'
import type { Recipe } from './recipes'
import { PostcardSection } from './Postcards'
import { readPostcardDraft } from './postcardData'
import { pickLemonMood } from './lemonMoods'
import type { LemonMood } from './lemonMoods'

const loadRecipeSheet = () => import('./RecipeSheet')
const loadPostcardPreview = () => import('./PostcardPreviewSheet')
const loadRewardSheet = () => import('./ChallengeSuccess')
const RecipeSheet = lazy(loadRecipeSheet)
const PostcardPreviewSheet = lazy(loadPostcardPreview)
const ChallengeSuccess = lazy(loadRewardSheet)

function App() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  if (!isMobile) return null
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
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
    let idle = 0
    const preload = () => { void Promise.allSettled([loadRecipeSheet(), loadPostcardPreview(), loadRewardSheet()]) }
    const timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(preload, { timeout: 2000 })
      else preload()
    }, 3000)
    return () => { window.clearTimeout(timer); if (idle) window.cancelIdleCallback(idle) }
  }, [])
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
    <MobileRecipes onOpen={setRecipe} />
    <PostcardSection draft={draft} onChange={setDraft} onPreview={openPreview} />
    <MobileChallenge values={challenge} onToggle={index => setChallenge(values => values.map((value, i) => i === index ? !value : value))} onCelebrate={showReward} />
    <Suspense fallback={null}>
      {preview && <PostcardPreviewSheet draft={draft} onBack={closePreview} onShared={markKindness} />}
      {recipe && <RecipeSheet recipe={recipe} onClose={closeRecipe} onMade={markRecipeMade} />}
      {reward && <ChallengeSuccess key={reward.id} mood={reward} onClose={closeSuccess} onShared={markKindness} />}
    </Suspense>
  </>
}

export default App
