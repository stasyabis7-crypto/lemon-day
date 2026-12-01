import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import react from '@vitejs/plugin-react'
import { build, resolveConfig } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const { base } = await resolveConfig({ root }, 'build')
// Vite resolves image URLs identically for this build-time render and the
// client build. This component has no browser APIs or runtime dependencies.
const result = await build({ root, configFile: false, base, plugins: [react()], logLevel: 'silent', build: { ssr: 'src/firstScreenEntry.ts', write: false, minify: false } })
const entry = result.output.find(chunk => chunk.type === 'chunk' && chunk.isEntry)
assert(entry, 'Missing first-screen render entry')
const tempRoot = join(root, 'node_modules/.tmp')
await mkdir(tempRoot, { recursive: true })
const temp = await mkdtemp(join(tempRoot, 'first-screen-'))
let markup
try {
  const modulePath = join(temp, 'render.mjs')
  await writeFile(modulePath, entry.code)
  const { default: FirstScreen, initializeFirstScreen } = await import(pathToFileURL(modulePath).href)
  // The HTML head already contains mobile-only image preloads.
  markup = renderToStaticMarkup(createElement(FirstScreen)).replace(/<link\b[^>]*rel="preload"[^>]*\/>/g, '') + `<script>(${initializeFirstScreen.toString()})()</script>`
} finally {
  await rm(temp, { recursive: true, force: true })
}
const htmlPath = join(root, 'dist/index.html')
let html = await readFile(htmlPath, 'utf8')
assert(html.includes('<!--first-screen-->'), 'Missing first-screen HTML slot')
html = html.replace('<!--first-screen-->', markup)
// Inline the small initial stylesheet too: an external CSS request must not
// hold up the already-rendered hero on a slow connection. Sheet CSS stays lazy.
const stylesheets = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]
assert(stylesheets.length > 0, 'Missing first-screen stylesheet')
for (const [index, [tag, href]] of stylesheets.entries()) {
  assert(href.startsWith(base), `Unexpected stylesheet URL: ${href}`)
  const css = await readFile(join(root, 'dist', href.slice(base.length)), 'utf8')
  html = html.replace(tag, `<style${index === 0 ? ' id="first-screen-styles"' : ''}>${css.replaceAll('</style', '<\\/style')}</style>`)
}
for (const [, src] of markup.matchAll(/src="([^"]+)"/g)) {
  if (src.startsWith('data:')) continue
  assert(src.startsWith(base), `Unexpected first-screen asset: ${src}`)
  await readFile(join(root, 'dist', src.slice(base.length)))
}
await writeFile(htmlPath, html)
console.log('Prerendered hero and desktop notice with inline CSS; first paint needs no JavaScript or external stylesheet')
