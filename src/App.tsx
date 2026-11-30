import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import MobileHero from './MobileHero'
import { MobileRecipes, MobileChallenge } from './MobileBlocks'
import RecipeSheet from './RecipeSheet'
import type { Recipe } from './recipes'
import postcardHeading from './assets/recipes/postcard-heading.svg?inline'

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
  const [toast, setToast] = useState('')
  useEffect(() => {
    try { localStorage.setItem('lemon-challenge', JSON.stringify(challenge)) } catch { /* Private browsing can disable storage. */ }
  }, [challenge])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])
  const closeRecipe = useCallback(() => setRecipe(null), [])
  const markRecipeMade = useCallback(() => {
    setChallenge(values => values.map((value, index) => index === 0 ? true : value))
    setToast('Something lemony: done!')
  }, [])
  return <>
    <main id="top" className="mobile-site">
      <MobileHero />
      <MobileRecipes onOpen={setRecipe} />
      <PostcardSection />
      <MobileChallenge values={challenge} onToggle={index => setChallenge(values => values.map((value, i) => i === index ? !value : value))} />
    </main>
    {recipe && <RecipeSheet recipe={recipe} onClose={closeRecipe} onMade={markRecipeMade} />}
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

function PostcardSection() {
  const [template, setTemplate] = useState(0)
  const [message, setMessage] = useState('A little sunshine, just for you 🌞')
  const [personal, setPersonal] = useState('')
  const [copied, setCopied] = useState(false)
  const canShare = typeof (navigator as unknown as { share?: unknown }).share === 'function'
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const messages = ['A little sunshine, just for you 🌞', 'You bring colour to my grey days 🌈', 'Wish you were here. The kettle’s on.']
  useEffect(() => { drawPostcard(canvasRef.current, template, message, personal) }, [template, message, personal])

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'lemon-day-postcard.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }
  const copy = async () => { await navigator.clipboard.writeText(personal ? `${message}\n${personal}` : message); setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const share = async () => {
    const canvas = canvasRef.current
    if (!canvas || !navigator.share) return
    canvas.toBlob(async blob => { if (blob) await navigator.share({ files: [new File([blob], 'lemon-day-postcard.png', { type: 'image/png' })], title: 'Lemon Day postcard' }) })
  }
  return <section className="postcards section mobile-postcards" id="postcards"><div className="container"><div className="section-heading"><h2><img src={postcardHeading} width="353" height="126" alt="Send a little sunshine" /></h2></div><div className="postcard-grid">
    <div className="postcard-controls"><fieldset><legend>Design</legend><div className="template-grid">{[0,1,2].map(index => <button type="button" key={index} className={template === index ? 'template active' : 'template'} onClick={() => setTemplate(index)} aria-label={`Template ${index + 1}`}><span className={`template-preview template-${index}`}><LemonMark size={32} /></span></button>)}</div></fieldset>
      <fieldset><legend>Message</legend><div className="message-options">{messages.map(text => <label key={text}><input type="radio" name="message" value={text} checked={message === text} onChange={() => setMessage(text)} /><span>{text}</span></label>)}</div></fieldset>
      <label>Your note <small>{personal.length}/80</small><textarea maxLength={80} value={personal} onChange={(e) => setPersonal(e.target.value)} placeholder="Add a personal note…" /></label></div>
    <div className="postcard-preview"><canvas ref={canvasRef} width={1080} height={1350} aria-label="Postcard preview" /></div>
  </div><div className="postcard-actions"><button className="button yellow" type="button" onClick={download}>Download PNG</button><button className="button outline" type="button" onClick={copy}>{copied ? 'Copied!' : 'Copy message'}</button>{canShare && <button className="button green" type="button" onClick={share}>Share postcard</button>}</div></div></section>
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function drawPostcard(canvas: HTMLCanvasElement | null, template: number, message: string, personal: string) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 1080, 1350)
  ctx.fillStyle = template === 0 ? '#FAED7C' : template === 1 ? '#314CD9' : '#FFE1FE'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = template === 1 ? '#FFFDF5' : '#23291F'
  ctx.beginPath(); ctx.arc(template === 1 ? 780 : 540, 395, template === 2 ? 220 : 260, 0, Math.PI * 2); ctx.fillStyle = template === 1 ? '#F6D649' : template === 2 ? '#435B35' : '#FFFDF5'; ctx.fill()
  ctx.strokeStyle = template === 1 ? '#435B35' : '#F6D649'; ctx.lineWidth = 18
  for (let i = 0; i < 8; i++) { ctx.beginPath(); const angle = i * Math.PI / 4; ctx.moveTo((template === 1 ? 780 : 540) + Math.cos(angle)*300, 395 + Math.sin(angle)*300); ctx.lineTo((template === 1 ? 780 : 540) + Math.cos(angle)*345, 395 + Math.sin(angle)*345); ctx.stroke() }
  ctx.fillStyle = template === 1 ? '#FFFDF5' : '#23291F'
  ctx.textAlign = 'center'; ctx.font = '700 58px system-ui, sans-serif'
  const lines = wrapText(ctx, message, 820)
  lines.forEach((line, i) => ctx.fillText(line, 540, 820 + i * 76))
  if (personal) { ctx.font = 'italic 38px system-ui, sans-serif'; ctx.globalAlpha = .82; wrapText(ctx, personal, 820).slice(0, 3).forEach((line, i) => ctx.fillText(line, 540, 1050 + i * 48)); ctx.globalAlpha = 1 }
  ctx.font = '600 28px system-ui, sans-serif'; ctx.fillStyle = template === 1 ? '#FFFDF5' : '#435B35'; ctx.fillText('Lemon Day · November 30', 540, 1270)
}

export default App
