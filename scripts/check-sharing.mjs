import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/sharing.ts', import.meta.url), 'utf8')
const code = stripTypeScriptTypes(source.replace(/^import[^\n]*\n/gm, '').replaceAll('import.meta.env.BASE_URL', "'/lemon-day/'"), { mode: 'transform' }).replace(/export /g, '')
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRz0AAAAASUVORK5CYII=', 'base64')
const file = new File([png], 'lemon-day-sunny-mood.png', { type: 'image/png' })
const mood = { name: 'Sunny Lemon', description: 'A little sunshine' }
const site = 'https://stasyabis7-crypto.github.io/lemon-day/'

function fixture(options = {}) {
  const calls = { shares: [], downloads: [], copies: [], probes: [] }
  const navigator = {
    userAgent: options.ua ?? 'Mozilla/5.0 (Linux; Android 15) Chrome/140.0',
    maxTouchPoints: options.touch ?? 0,
    share: options.noShare ? undefined : async data => {
      calls.shares.push(data)
      if (options.error) throw options.error
    },
    canShare: data => {
      calls.probes.push(data)
      if (options.probeError) throw new Error('File sharing unavailable')
      // A legacy browser ignores files, then validates any remaining text.
      return options.files === false ? !!(data.text || data.url || data.title) : !!data.files
    },
    clipboard: options.noClipboard ? undefined : { writeText: text => {
      calls.copies.push(text)
      if (options.clipboardError) return Promise.reject(new Error('Clipboard denied'))
      return options.copyPromise ?? Promise.resolve()
    } },
  }
  const document = { createElement: () => ({ click() { calls.downloads.push(this.download) }, remove() {} }), body: { append() {} } }
  class BlobURL extends URL { static createObjectURL() { return 'blob:mood-image' } static revokeObjectURL() {} }
  const context = { URL: BlobURL, navigator, document, window: { location: { origin: 'https://stasyabis7-crypto.github.io' }, setTimeout() {} }, moodPhrase: value => `a ${value.name}`, File, Error }
  vm.createContext(context)
  vm.runInContext(`${code}\nglobalThis.runShare = shareImage`, context)
  return { calls, share: (kind = 'lemon') => context.runShare(file, kind, mood) }
}

const android = fixture()
assert.equal(await android.share(), 'shared')
assert.deepEqual(Object.keys(android.calls.probes[0]), ['files'])
const payload = android.calls.shares[0]
assert.equal(payload.files[0], file)
assert.equal(payload.files[0].type, 'image/png')
assert.deepEqual(Buffer.from(await payload.files[0].arrayBuffer()), png)
assert(payload.text.includes(site))
assert(!('url' in payload), 'Link must travel in the image caption, not as a competing URL item')
assert.equal(android.calls.downloads.length, 0)
console.log('PASS: native sharing attaches the unchanged PNG and includes the site link in its caption')

for (const [ua, touch] of [
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1', 5],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', 5],
]) {
  const apple = fixture({ ua, touch })
  assert.equal(await apple.share(), 'shared-image-and-copied')
  assert.deepEqual(Object.keys(apple.calls.shares[0]), ['files'])
  assert.equal(apple.calls.shares[0].files[0], file)
  assert(apple.calls.copies[0].includes(site))
}
console.log('PASS: iPhone and iPad share the actual image and copy its caption/link separately')

for (const options of [{ files: false }, { noShare: true }, { probeError: true }, { error: new Error('Native share rejected') }]) {
  const fallback = fixture(options)
  assert.equal(await fallback.share(), 'saved-and-copied')
  assert.deepEqual(fallback.calls.downloads, [file.name])
  assert(fallback.calls.copies[0].includes(site))
  if (!options.error) assert.equal(fallback.calls.shares.length, 0, 'Never invoke link-only native sharing when files are unsupported')
}
console.log('PASS: unsupported/rejected file sharing saves the PNG instead of silently sharing only a link')

const cancelled = fixture({ error: { name: 'AbortError' } })
assert.equal(await cancelled.share(), 'cancelled')
assert.equal(cancelled.calls.downloads.length, 0)
assert.equal(cancelled.calls.copies.length, 0)
const denied = fixture({ files: false, noClipboard: true })
assert.equal(await denied.share(), 'saved')
assert.equal(denied.calls.downloads.length, 1)
const appleDenied = fixture({ ua: 'iPhone', clipboardError: true })
assert.equal(await appleDenied.share(), 'shared-image')
assert.equal(appleDenied.calls.shares[0].files[0], file)
console.log('PASS: cancellation and clipboard denial never report a copied link or discard the image')

let resolveCopy
const copyPromise = new Promise(resolve => { resolveCopy = resolve })
const immediate = fixture({ ua: 'iPhone', copyPromise })
const pending = immediate.share()
assert.equal(immediate.calls.shares.length, 1, 'Native share must run synchronously in the tap, before the clipboard promise resolves')
resolveCopy()
assert.equal(await pending, 'shared-image-and-copied')
const postcard = fixture()
assert.equal(await postcard.share('postcard'), 'shared')
assert(postcard.calls.shares[0].text.includes(`${site}#postcards`))
assert.equal(postcard.calls.shares[0].files[0], file)
console.log('PASS: native user activation is preserved and postcards retain image/link sharing')
