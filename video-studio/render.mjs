#!/usr/bin/env node
// Renders a reel from a JSON script:
//   node video-studio/render.mjs video-studio/examples/mythos.json [out.mp4]
// Writes the MP4 (1080 x 1920, 30 fps unless "fps" says otherwise) and a contact sheet (.jpg) to check it.
import { spawn } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const here = dirname(fileURLToPath(import.meta.url))
const W = 1080
const H = 1920
const WORKERS = 4
const IMAGES = ['.jpg', '.jpeg', '.png', '.webp']

function run(cmd, args) {
  return new Promise((ok, fail) => {
    const p = spawn(cmd, args)
    let out = ''
    let err = ''
    p.stdout.on('data', (d) => (out += d))
    p.stderr.on('data', (d) => (err += d))
    p.on('error', fail)
    p.on('close', (code) => (code ? fail(new Error(`${cmd} failed:\n${err.slice(-1500)}`)) : ok(out)))
  })
}

const specPath = process.argv[2]
if (!specPath) {
  console.error('Usage: node render.mjs <script.json> [out.mp4]')
  process.exit(1)
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'))
// Use 24 when the clips are 24 fps, otherwise slow camera moves judder
const FPS = spec.fps ?? 30
const base = dirname(resolve(specPath))
const out = resolve(process.argv[3] ?? join(here, 'out', basename(specPath, '.json') + '.mp4'))
mkdirSync(dirname(out), { recursive: true })
const file = (p) => {
  const full = resolve(base, p)
  if (!existsSync(full)) throw new Error(`File not found: ${full}`)
  return full
}

const tmp = mkdtempSync(join(tmpdir(), 'reel-'))
try {
  await render()
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

async function render() {
  // 1. Overlay: text, cards and logo as transparent frames. Identical frames
  //    are drawn once and linked.
  const browser = await chromium.launch()
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: W, height: H } })
    page.on('pageerror', (e) => console.error('page:', e.message))
    await page.goto(pathToFileURL(join(here, 'stage.html')).href)
    return { page, info: await page.evaluate((s) => window.load(s), spec) }
  }
  const pages = await Promise.all(Array.from({ length: WORKERS }, open))
  const { duration, warnings } = pages[0].info
  for (const w of warnings) console.warn('WARNING', w)
  const total = Math.round(duration * FPS)
  const signatures = await pages[0].page.evaluate(
    ([n, fps]) => Array.from({ length: n }, (_, i) => window.seek(i / fps)),
    [total, FPS],
  )
  const name = (i) => join(tmp, `f${String(i).padStart(5, '0')}.png`)
  const first = new Map()
  signatures.forEach((s, i) => first.has(s) || first.set(s, i))
  const unique = [...first.values()]
  let next = 0
  await Promise.all(
    pages.map(async ({ page }) => {
      while (next < unique.length) {
        const i = unique[next++]
        await page.evaluate((t) => void window.seek(t), i / FPS)
        await page.screenshot({ path: name(i), omitBackground: true })
      }
    }),
  )
  await browser.close()
  signatures.forEach((s, i) => first.get(s) !== i && linkSync(name(first.get(s)), name(i)))
  console.log(`overlay: ${total} frames, ${unique.length} drawn`)

  // 2. Background clips, hard cuts, slow push-in, darkened for readability.
  const clips = spec.background
  if (!clips?.length) throw new Error('"background" needs at least one clip or photo')
  const fixed = clips.reduce((sum, c) => sum + (c.length ?? 0), 0)
  const open_ = clips.filter((c) => !c.length).length
  const share = open_ ? (duration - fixed) / open_ : 0
  if (open_ && share < 0.5) throw new Error('The background clips are longer than the reel. Shorten a "length".')
  if (!open_ && fixed < duration - 0.05) throw new Error(`The background is ${fixed}s long, the reel ${duration}s. Leave out "length" on the last clip to fill the rest.`)
  const defaults = { statement: { dim: 0.3, zoom: 0 }, reel: { dim: 0.2, zoom: 0.18 }, cards: { dim: 0.1, zoom: 0.08 }, kinetic: { dim: 0.08, zoom: 0 } }[spec.style]
  const inputs = []
  const filters = []
  for (const [i, c] of clips.entries()) {
    const src = file(c.src)
    const isImage = IMAGES.includes(extname(src).toLowerCase())
    const frames = Math.ceil((c.length ?? share) * FPS)
    const zoom = c.zoom ?? (isImage ? Math.max(0.08, defaults.zoom) : defaults.zoom)
    const keep = 1 - (c.dim ?? defaults.dim)
    const [fx, fy] = c.focus ?? [0.5, 0.5]
    if (isImage) inputs.push('-i', src)
    else {
      const have = Number(await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
      const need = (c.start ?? 0) + (c.length ?? share)
      if (have + 0.05 < need) console.warn(`WARNING background ${i + 1}: clip ends at ${have.toFixed(1)}s but ${need.toFixed(1)}s are needed, it holds the last frame`)
      inputs.push('-ss', String(c.start ?? 0), '-i', src)
    }
    // Zooming works on a 2x picture so that the slow movement does not jitter
    const k = zoom ? 2 : 1
    const steps = [
      ...(isImage ? [] : [`fps=${FPS}`, 'tpad=stop_mode=clone:stop=-1']),
      `scale=${W * k}:${H * k}:force_original_aspect_ratio=increase:flags=lanczos:out_color_matrix=bt709:out_range=tv`,
      'format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
      `crop=${W * k}:${H * k}:(iw-ow)*${fx}:(ih-oh)*${fy}`,
      ...(zoom
        ? [`zoompan=z='1+${zoom}*on/${frames}':x='(iw-iw/zoom)*${fx}':y='(ih-ih/zoom)*${fy}':d=${isImage ? frames : 1}:s=${W}x${H}:fps=${FPS}`]
        : isImage ? [`loop=${frames}:1`, `fps=${FPS}`] : []),
      `trim=end_frame=${frames}`,
      `setpts=N/${FPS}/TB`,
      // not drawbox: it blends the subsampled colour planes more than once
      `lutyuv=y='16+(val-16)*${keep}':u='128+(val-128)*${keep}':v='128+(val-128)*${keep}'`,
      'setsar=1,format=yuv420p',
    ]
    filters.push(`[${i}:v]${steps.join(',')}[b${i}]`)
  }
  const n = clips.length
  filters.push(clips.map((_, i) => `[b${i}]`).join('') + `concat=n=${n}[bg]`)
  filters.push(`[bg][${n}:v]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`)

  // 3. Music: levelled for social, fading out at the end.
  if (spec.music) {
    const m = typeof spec.music === 'string' ? { src: spec.music } : spec.music
    inputs.push('-framerate', String(FPS), '-i', join(tmp, 'f%05d.png'), '-stream_loop', '-1', '-ss', String(m.start ?? 0), '-i', file(m.src))
    filters.push(`[${n + 1}:a]atrim=0:${duration},asetpts=N/SR/TB,loudnorm=I=-16:TP=-1.5,aresample=48000,afade=t=out:st=${duration - 0.8}:d=0.8[a]`)
  } else {
    console.warn('NOTE no "music" set, the video is silent')
    inputs.push('-framerate', String(FPS), '-i', join(tmp, 'f%05d.png'), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo')
    filters.push(`[${n + 1}:a]anull[a]`)
  }
  await run('ffmpeg', ['-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[v]', '-map', '[a]', '-t', String(total / FPS),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out])

  const sheet = out.replace(/\.mp4$/, '') + '.jpg'
  await run('ffmpeg', ['-y', '-i', out, '-vf', `fps=16/${duration},scale=270:-1,tile=8x2`, '-frames:v', '1', '-q:v', '3', sheet])
  console.log(`${out}\n${sheet}`)
}
