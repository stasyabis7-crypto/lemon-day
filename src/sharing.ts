import { moodPhrase } from './lemonMoods'
import type { LemonMood } from './lemonMoods'

export const POSTCARD_SHARE_TEXT = 'Hi! I want to share a sunshine with you) You can do the same here'
export const LEMON_SHARE_TEXT = 'Here’s my mood today 🍋 Find your own at Lemon Day'

export function siteLink(anchor = '') {
  const url = new URL(import.meta.env.BASE_URL, window.location.origin)
  url.hash = anchor
  return url.href
}

export function imageShareData(file: File, kind: 'postcard' | 'lemon', mood?: LemonMood): ShareData {
  return {
    title: kind === 'postcard' ? 'A little sunshine for you · Lemon Day' : 'My mood today · Lemon Day',
    text: kind === 'postcard' ? POSTCARD_SHARE_TEXT : mood ? `Today I’m ${moodPhrase(mood)} 🍋 ${mood.description}. What’s your mood?` : LEMON_SHARE_TEXT,
    url: siteLink(kind === 'postcard' ? 'postcards' : ''),
    files: [file],
  }
}

export function downloadImage(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export type ShareResult = 'shared' | 'shared-image-and-copied' | 'shared-image' | 'cancelled' | 'saved-and-copied' | 'saved'

export function canShareImage(file: File) {
  // Probe files alone: a text-only implementation can accept a mixed payload
  // while silently ignoring its unknown `files` member.
  try { return !!navigator.share && navigator.canShare?.({ files: [file] }) === true }
  catch { return false }
}

export function sharesImageOnly() {
  // iPad can use a desktop user agent. Mixed image/text sharing can drop the
  // image on iOS: https://bugs.webkit.org/show_bug.cgi?id=251500
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
}

async function copyCaption(text: string) {
  if (!navigator.clipboard?.writeText) return false
  try { await navigator.clipboard.writeText(text); return true }
  catch { return false }
}

// Files are prepared before the tap, so native sharing keeps its user activation.
export async function shareImage(file: File, kind: 'postcard' | 'lemon', mood?: LemonMood): Promise<ShareResult> {
  const data = imageShareData(file, kind, mood)
  const caption = `${data.text}\n${data.url}`
  let copied: Promise<boolean> | undefined
  if (canShareImage(file)) {
    try {
      if (sharesImageOnly()) {
        // Start both APIs in the original tap; awaiting clipboard first loses
        // the activation required by the native share menu on some devices.
        copied = copyCaption(caption)
        await navigator.share({ files: [file] })
        return await copied ? 'shared-image-and-copied' : 'shared-image'
      }
      // Keep the link in the caption rather than a separate URL share item.
      await navigator.share({ files: [file], title: data.title, text: caption })
      return 'shared'
    } catch (error) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') return 'cancelled'
      // Embedded browsers can advertise sharing but reject it when invoked.
    }
  }
  downloadImage(file)
  return await (copied ?? copyCaption(caption)) ? 'saved-and-copied' : 'saved'
}
