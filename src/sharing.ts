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

export type ShareResult = 'shared' | 'cancelled' | 'saved-and-copied' | 'saved'

// Files are prepared before the tap, so native sharing keeps its user activation.
export async function shareImage(file: File, kind: 'postcard' | 'lemon', mood?: LemonMood): Promise<ShareResult> {
  const data = imageShareData(file, kind, mood)
  if (navigator.share && navigator.canShare?.(data)) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled'
      // Embedded browsers can advertise sharing but reject it when invoked.
    }
  }
  downloadImage(file)
  try {
    await navigator.clipboard.writeText(`${data.text}\n${data.url}`)
    return 'saved-and-copied'
  } catch { return 'saved' }
}
