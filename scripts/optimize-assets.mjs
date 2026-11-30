import { execFile } from 'node:child_process'
import { mkdir, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../', import.meta.url))
const tasks = []
const add = (source, output, quality, width) => tasks.push({ source, output, quality, width })
for (const name of ['lemon-date-holographic', 'lemon-face-holographic', 'lemon-date', 'lemon-top']) {
  add(`src/assets/figma-hero/${name}.webp`, `src/assets/web/hero/${name}.webp`, 84, 1024)
}
for (const name of ['tea', 'pasta', 'yogurt']) add(`src/assets/recipes/${name}.webp`, `src/assets/web/recipes/${name}.webp`, 84)
for (const name of ['pasta-sticker', 'yellow-sticker', 'kindness-sticker']) add(`src/assets/recipes/${name}.webp`, `src/assets/web/recipes/${name}.webp`, 86, 512)
for (const name of ['blue-lemons', 'yellow-lemons', 'lemon-slices']) {
  add(`src/assets/postcards/${name}.webp`, `src/assets/web/postcards/${name}.webp`, 84)
  add(`src/assets/postcards/${name}.webp`, `src/assets/web/postcards/${name}-thumb.webp`, 80, 320)
}
for (const name of ['skater', 'music-lover', 'roller', 'bookworm', 'ukulele', 'photographer', 'artist', 'dreamer', 'tennis', 'sunny']) {
  add(`src/assets/lemon-moods/cutouts/${name}.png`, `src/assets/web/moods/${name}.webp`, 90)
}

let cursor = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  while (cursor < tasks.length) {
    const task = tasks[cursor++]
    const output = join(root, task.output)
    await mkdir(dirname(output), { recursive: true })
    const args = ['-quiet', '-q', String(task.quality), '-m', '6', '-alpha_q', '100', '-exact']
    if (task.width) args.push('-resize', String(task.width), '0')
    args.push(join(root, task.source), '-o', output)
    await run('cwebp', args)
    const [before, after] = await Promise.all([stat(join(root, task.source)), stat(output)])
    console.log(`${task.output}: ${Math.round(before.size / 1024)} → ${Math.round(after.size / 1024)} KiB`)
  }
}))

await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', join(root, 'src/assets/figma-hero/lemon-date-holographic.webp'), '-vf', 'scale=128:128:force_original_aspect_ratio=decrease:flags=lanczos,pad=128:128:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=rgba', '-frames:v', '1', '-compression_level', '9', join(root, 'public/lemon-date-favicon.png')])
await run('python3', ['-c', "from fontTools.ttLib import TTFont\nfrom pathlib import Path\nimport sys\nfor source in Path(sys.argv[1]).glob('onest-*.ttf'):\n font=TTFont(source);font.flavor='woff2';font.save(source.with_suffix('.woff2'))", join(root, 'public/fonts')])
console.log('Generated transparent 128px favicon and lossless WOFF2 font containers')
