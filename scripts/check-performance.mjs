import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(join(root, 'dist/.vite/manifest.json'), 'utf8'))
const initial = new Set()
function visit(key) {
  if (initial.has(key)) return
  initial.add(key)
  for (const dependency of manifest[key].imports ?? []) visit(dependency)
}
for (const [key, chunk] of Object.entries(manifest)) if (chunk.isEntry) visit(key)
const initialJs = (await Promise.all([...initial].filter(key => manifest[key].file.endsWith('.js')).map(async key => gzipSync(await readFile(join(root, 'dist', manifest[key].file))).length))).reduce((a, b) => a + b, 0)
const sum = async paths => (await Promise.all(paths.map(async path => (await stat(join(root, path))).size))).reduce((a, b) => a + b, 0)
const heroNames = ['lemon-date-holographic', 'lemon-face-holographic', 'lemon-date', 'lemon-top']
const hero = await sum(heroNames.map(name => `src/assets/web/hero/${name}.webp`))
const favicon = await sum(['public/lemon-date-favicon.png'])
const fonts = await sum(['public/fonts/onest-regular.woff2', 'public/fonts/onest-bold.woff2'])
const thumbnails = await sum(['blue-lemons', 'yellow-lemons', 'lemon-slices'].map(name => `src/assets/web/postcards/${name}-thumb.webp`))
const metrics = { heroBytes: hero, faviconBytes: favicon, fontBytes: fonts, initialJsGzipBytes: initialJs, postcardThumbnailBytes: thumbnails }
console.log(JSON.stringify(metrics, null, 2))
assert(hero <= 400 * 1024, 'Hero images exceed 400 KiB')
assert(favicon <= 24 * 1024, 'Favicon exceeds 24 KiB')
assert(fonts <= 75 * 1024, 'Onest fonts exceed 75 KiB')
assert(initialJs <= 140 * 1024, 'Initial JavaScript exceeds 140 KiB gzip')
assert(thumbnails <= 55 * 1024, 'Postcard thumbnails exceed 55 KiB')
for (const component of ['RecipeSheet', 'PostcardPreviewSheet', 'ChallengeSuccess']) {
  const entry = Object.entries(manifest).find(([key]) => key.endsWith(`/${component}.tsx`))
  assert(entry && entry[1].isDynamicEntry && !initial.has(entry[0]), `${component} must load separately from the first screen`)
}
const html = await readFile(join(root, 'dist/index.html'), 'utf8')
const htmlGzip = gzipSync(html).length
assert(htmlGzip <= 24 * 1024, 'First-screen HTML exceeds 24 KiB gzip')
assert(html.includes('id="mobile-hero-title"') && html.includes('Find your little sunshine'), 'First screen must be visible before JavaScript loads')
assert(html.includes('id="first-screen-styles"'), 'First-screen CSS must be inline')
assert(!/<link\b[^>]*rel="stylesheet"/.test(html), 'An external stylesheet blocks the first paint')
assert(!/<[^>]*class="mobile-hero[^"]*"[^>]*style="[^"]*opacity:\s*0/.test(html), 'The prerendered hero is hidden until JavaScript runs')
assert((html.match(/class="mobile-hero"/g) ?? []).length === 1 && (html.match(/id="root"/g) ?? []).length === 1, 'First screen or interactive root is duplicated')
const heroRule = html.match(/\.mobile-hero\{[^}]*--hero-unit[^}]*\}/)?.[0]
assert(heroRule && [...heroRule.matchAll(/(?:^|;)height:([^;}]+)/g)].at(-1)?.[1] === 'var(--hero-height,100svh)', 'Hero must use its captured pixel height when the address bar hides')
for (const name of heroNames) assert(html.includes(manifest[`src/assets/web/hero/${name}.webp`].file), `Missing hero preload: ${name}`)
assert(html.includes('/lemon-day/fonts/onest-regular.woff2') && html.includes('/lemon-day/fonts/onest-bold.woff2'), 'Missing base-aware font preloads')
console.log(`PASS: first-screen HTML (${htmlGzip} bytes gzip) paints without JavaScript or a CSS request; stable hero, asset budgets, and separate modal chunks`)
