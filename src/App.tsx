import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import MobileHero from './MobileHero'
import { MobileRecipes, MobileChallenge } from './MobileBlocks'
import RecipeSheet from './RecipeSheet'
import type { Recipe } from './recipes'
import { PostcardSection, PostcardPreviewSheet } from './Postcards'
import { readPostcardDraft, renderLemonReward } from './postcardImage'
import ChallengeSuccess from './ChallengeSuccess'

function App() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  if (!isMobile) return <main className="desktop-notice"><LemonMark size={68} /><h1>Сайт доступен только на мобильном</h1><p>Открой Lemon Day на телефоне.</p></main>
  return <MobilePage />
}

function MobilePage() {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [challenge, setChallenge] = useState<boolean[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('lemon-challenge') || 'null')
      return Array.isArray(saved) && saved.length === 3 ? saved.map(Boolean) : [false, false, false]
    } catch { return [false, false, false] }
  })
  const [draft, setDraft] = useState(readPostcardDraft)
  const [preview, setPreview] = useState(false)
  const [success, setSuccess] = useState(false)
  const [completionPending, setCompletionPending] = useState(false)
  const [lemonFile, setLemonFile] = useState<File | null>(null)
  const [toast, setToast] = useState('')
  const count = challenge.filter(Boolean).length
  const previousCount = useRef(count)

  useEffect(() => {
    try { localStorage.setItem('lemon-challenge', JSON.stringify(challenge)) } catch { /* Private browsing can disable storage. */ }
    if (count === 3 && previousCount.current < 3) setCompletionPending(true)
    if (count < 3) setCompletionPending(false)
    previousCount.current = count
  }, [challenge, count])
  useEffect(() => {
    try { sessionStorage.setItem('lemon-postcard', JSON.stringify(draft)) } catch { /* The editor still works without storage. */ }
  }, [draft])
  useEffect(() => {
    let cancelled = false
    renderLemonReward().then(file => { if (!cancelled) setLemonFile(file) }).catch(() => { /* Retry when the reward is opened. */ })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (!success || lemonFile) return
    let cancelled = false
    renderLemonReward().then(file => { if (!cancelled) setLemonFile(file) }).catch(() => { if (!cancelled) setToast('Could not prepare your lemon. Please close and reopen the celebration.') })
    return () => { cancelled = true }
  }, [success, lemonFile])
  useEffect(() => {
    if (!completionPending || count !== 3 || recipe || preview) return
    const timer = window.setTimeout(() => { setSuccess(true); setCompletionPending(false) }, 850)
    return () => window.clearTimeout(timer)
  }, [completionPending, count, recipe, preview])
  useEffect(() => {
    if (window.location.hash !== '#postcards') return
    const frame = window.requestAnimationFrame(() => document.getElementById('postcards')?.scrollIntoView({ behavior: 'instant' }))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])
  const closeRecipe = useCallback(() => setRecipe(null), [])
  const closeSuccess = useCallback(() => setSuccess(false), [])
  const markRecipeMade = useCallback(() => {
    setChallenge(values => values.map((value, index) => index === 0 ? true : value))
    setToast('Something lemony: done!')
  }, [])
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
      <MobileChallenge values={challenge} onToggle={index => setChallenge(values => values.map((value, i) => i === index ? !value : value))} onCelebrate={() => setSuccess(true)} />
    </main>
    {preview && <PostcardPreviewSheet draft={draft} onBack={closePreview} onShared={markKindness} />}
    {recipe && <RecipeSheet recipe={recipe} onClose={closeRecipe} onMade={markRecipeMade} />}
    {success && <ChallengeSuccess file={lemonFile} onClose={closeSuccess} onShared={markKindness} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </>
}

function LemonMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="23" fill="#F6D649" stroke="#435B35" strokeWidth="3" />
      <path d="M32 9v46M9 32h46M16 16l32 32M48 16L16 48" stroke="#FFFDF5" strokeWidth="2" opacity=".8" />
      <path d="M34 12c2-7 9-9 15-7-1 7-7 11-15 7Z" fill="#435B35" />
    </svg>
  )
}


export default App
