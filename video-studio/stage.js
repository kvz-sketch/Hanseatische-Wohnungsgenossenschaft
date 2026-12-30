// Builds the overlay for one reel and moves it to any point in time.
// load(spec) once, then seek(t) per frame. seek() is a pure function of t, so
// frames can be rendered in any order. It returns a signature of everything on
// screen: equal signatures mean identical frames.

const stage = document.getElementById('stage')
const tracks = []
let sig = ''

// --- easing --------------------------------------------------------------
const clamp = (x) => Math.max(0, Math.min(1, x))
const easeOut = (p) => 1 - (1 - p) ** 4
const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
const overshoot = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2)

// --- text ----------------------------------------------------------------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** **word** becomes the gold accent. */
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/gs, '<b>$1</b>')

function el(cls, html = '', style = {}, parent = stage) {
  const e = document.createElement('div')
  e.className = cls
  e.innerHTML = html
  Object.assign(e.style, style)
  parent.append(e)
  return e
}

/** Wraps every word (or character) of an element, keeping bold accents. */
function split(root, make) {
  const out = []
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) walk(child)
      else if (child.nodeType === 3) {
        const frag = document.createDocumentFragment()
        for (const part of child.textContent.split(/(\s+)/)) {
          if (!part) continue
          if (/^\s+$/.test(part)) frag.append(part)
          else frag.append(make(part, out))
        }
        child.replaceWith(frag)
      }
    }
  }
  walk(root)
  return out
}
const words = (root) =>
  split(root, (text, out) => {
    const w = document.createElement('span')
    w.className = 'w'
    const i = document.createElement('i')
    i.textContent = text
    w.append(i)
    out.push(i)
    return w
  })
const chars = (root) =>
  split(root, (text, out) => {
    // keep words unbreakable, otherwise lines wrap in the middle of a word
    const w = document.createElement('span')
    w.style.whiteSpace = 'nowrap'
    for (const c of text) {
      const s = document.createElement('span')
      s.style.display = 'inline-block'
      s.textContent = c
      w.append(s)
      out.push(s)
    }
    return w
  })

/** Shrinks a one-line element until it fits. */
function fit(e, max) {
  e.style.width = 'fit-content'
  let size = parseFloat(getComputedStyle(e).fontSize)
  while (e.scrollWidth > max && size > 10) {
    size -= 0.5
    e.style.fontSize = size + 'px'
  }
}

// --- animation -----------------------------------------------------------
// apply(p, leaving): p = 0 hidden, 1 fully there
function track(start, inDur, end, outDur, apply) {
  tracks.push((t) => {
    const leaving = end !== null && t >= end - outDur
    const p = leaving ? clamp((end - t) / outDur) : clamp((t - start) / inDur)
    apply(p, leaving, t)
  })
}
const set = (e, prop, value) => {
  e.style[prop] = value
  sig += value + ';'
}
const r = (x) => Math.round(x * 1000) / 1000

const fade = (e, start, end, d = 0.4) =>
  track(start, d, end, d, (p) => set(e, 'opacity', r(p)))
/** Fades in while dropping a few pixels, leaves upwards (logo). */
const drop = (e, start, end) =>
  track(start, 0.55, end, 0.45, (p) => {
    set(e, 'opacity', r(p))
    set(e, 'transform', `translateY(${r(-10 * (1 - easeOut(p)))}px)`)
  })
/** Blurred fade (navy boxes, offer text). */
const blur = (e, start, end, d = 0.5) =>
  track(start, d, end, d, (p) => {
    set(e, 'opacity', r(p))
    set(e, 'filter', p >= 1 ? 'none' : `blur(${r(8 * (1 - p))}px)`)
  })
/** Pops in with a small overshoot (icons). */
const pop = (e, start, end, d = 0.35) =>
  track(start, d, end, 0.2, (p, leaving) => set(e, 'transform', `scale(${r(leaving ? p : overshoot(p))})`))
const show = (e, start, end) =>
  tracks.push((t) => set(e, 'visibility', t >= start && (end === null || t < end) ? 'visible' : 'hidden'))
/** Words rise out of the baseline one after another, leave upwards. */
function rise(e, start, end, gap = 0.1) {
  const list = words(e)
  const outGap = Math.min(0.05, 0.4 / list.length)
  list.forEach((w, i) => {
    const stop = end === null ? null : end - (list.length - 1 - i) * outGap
    track(start + i * gap, 0.4, stop, 0.2, (p, leaving) =>
      set(w, 'transform', `translateY(${r((leaving ? -105 : 105) * (1 - easeOut(p)))}%)`),
    )
  })
  return start + list.length * gap + 0.3
}
/** Typewriter; on the way out the text is eaten from the left. */
function type(e, start, end, speed = 26) {
  const list = chars(e)
  const outDur = 0.45
  list.forEach((c, i) => {
    const on = start + i / speed
    const off = end === null ? Infinity : end - outDur + ((i + 1) / list.length) * outDur
    tracks.push((t) => set(c, 'visibility', t >= on && t < off ? 'visible' : 'hidden'))
  })
  return start + list.length / speed
}
/** A solid block sweeps across and leaves the text behind. */
function wipe(e, start, end, colour, d = 0.42) {
  const box = document.createElement('div')
  const text = document.createElement('div')
  text.style.position = 'relative'
  while (e.firstChild) text.append(e.firstChild)
  Object.assign(box.style, { position: 'absolute', inset: '0', background: colour })
  e.append(text, box)
  tracks.push((t) => {
    const out = end !== null && t >= end - d
    const p = clamp(out ? (t - end + d) / d : (t - start) / d)
    const q = easeInOut(p)
    const left = q < 0.5 ? 0 : (q - 0.5) * 200
    const right = q < 0.5 ? 100 - q * 200 : 0
    set(box, 'clipPath', p <= 0 || p >= 1 ? 'inset(0 100% 0 0)' : `inset(0 ${r(right)}% 0 ${r(left)}%)`)
    // text is visible left of the block on entry, right of it on exit
    const hidden = out ? `inset(-9px -9px -9px ${r(q < 0.5 ? 100 - right : 100)}%)` : `inset(-9px ${r(100 - left)}% -9px -9px)`
    set(text, 'clipPath', !out && p >= 1 ? 'none' : hidden)
  })
}
/** Words fade in with a sideways drift (number intro). */
function drift(e, start, end, from, reverse = false) {
  const list = words(e)
  list.forEach((w, i) => {
    const k = reverse ? list.length - 1 - i : i
    track(start + k * 0.04, 0.2, end, 0.25, (p) => set(w, 'opacity', r(p)))
  })
  track(start, 0.8, end, 0.3, (p) => set(e, 'transform', `translateX(${r(from * (1 - easeOut(p)))}px)`))
}
/** Digits drop into place one after another. */
function digits(e, start, end) {
  const list = chars(e)
  list.forEach((c, i) => {
    const stop = end - (list.length - 1 - i) * 0.03
    track(start + i * 0.09, 0.3, stop, 0.2, (p, leaving) => {
      set(c, 'opacity', r(leaving ? p : easeOut(p)))
      set(c, 'transform', `translateY(${leaving ? 0 : r(-13 * (1 - easeOut(p)))}px)`)
    })
  })
}
const uncover = (e, start, end) =>
  track(start, 0.55, end, 0.4, (p, leaving) => {
    const cut = r(100 * (1 - easeInOut(p)))
    set(e, 'clipPath', p >= 1 ? 'none' : leaving ? `inset(0 0 0 ${cut}%)` : `inset(0 ${cut}% 0 0)`)
  })

// --- icons ---------------------------------------------------------------
const svg = (size, d, colour, width) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const CROSS = 'M5 5l14 14M19 5L5 19'
const CHECK = 'M4.5 12.5l5 5L19.5 7'
const DOWN = 'M12 3v18M5 14l7 7 7-7'
const OUT = 'M5 19L19 5M8 5h11v11'

function icon(parent, x, y, radius, background, inner, extra = {}) {
  return el('icon', inner, {
    left: x - radius + 'px', top: y - radius + 'px', width: 2 * radius + 'px', height: 2 * radius + 'px', background, ...extra,
  }, parent)
}

// --- scenes --------------------------------------------------------------
// Each gets its layer, its data, and start/end in seconds. `end` is null when
// the scene holds until the last frame.
const scenes = {
  /** White card, coral title swept in by a block, words rising (Reel 4a). */
  hook(layer, s, t0, t1) {
    const card = el('card white abs', '', { top: '413px', minHeight: '209px', padding: '24px 14px 20px 26px' }, layer)
    pop(icon(card, 48, 54, 27.5, '#f4a9a3', svg(29, CROSS, '#fff', 3.6)), t0, t1)
    const title = el('hook-title', rich(s.title), { width: 'fit-content', maxWidth: '278px', marginLeft: '66px', position: 'relative' }, card)
    const body = el('hook-body', rich(s.text), { marginTop: '7px' }, card)
    wipe(title, t0 + 0.05, t1 - 0.03, 'var(--coral)')
    rise(body, t0 + 0.25, t1 - 0.05)
    show(card, t0, t1)
  },

  /** White card with a typewriter (Reel 4b, first half). */
  mythos(layer, s, t0, t1) {
    const card = el('card white abs', '', { top: '430px', minHeight: '215px', padding: '34px 14px 22px 28px' }, layer)
    icon(card, 58, 61, 30, 'rgba(255,200,192,.6)', svg(21, CROSS, '#d9534a', 4))
    const label = el('label', esc(s.label ?? 'MYTHOS'), { fontSize: '41px', lineHeight: '54px', marginLeft: '71px', color: 'var(--coral-dark)' }, card)
    fit(label, 260)
    const body = el('myth-body', rich(s.text), { marginTop: '23px' }, card)
    const done = type(body, t0 + 0.05, t1)
    show(card, t0, t1)
    return done
  },

  /** Navy answer card, hard cut on the same spot (Reel 4b, second half). */
  realitaet(layer, s, t0, t1) {
    const card = el('card navy abs', '', { top: '430px', minHeight: '215px', borderRadius: '2px', padding: '27px 12px 20px 28px' }, layer)
    icon(card, 48, 48, 22, 'rgba(217,173,66,.18)', svg(22, CHECK, '#e2b94e', 2.6))
    const label = el('label', esc(s.label ?? 'REALITÄT'), { fontSize: '37px', lineHeight: '46px', marginLeft: '54px', color: 'var(--gold-dark)' }, card)
    fit(label, 282)
    const body = el('real-body', rich(s.text), { marginTop: '5px' }, card)
    const done = type(body, t0 + 0.05, t1, 36)
    show(card, t0, t1)
    show(label, t0 + 0.07, t1)
    return done
  },

  /** Pill, arrow, pill, then a navy explanation box (Reel 4a, middle). */
  ablauf(layer, s, t0, t1) {
    const steps = s.steps
    const boxTop = 461
    const gap = 177
    steps.forEach((text, i) => {
      const top = boxTop - 93 - gap * (steps.length - 1 - i)
      const row = el('abs', '', { left: 0, width: '480px', top: top + 'px', display: 'flex', justifyContent: 'center' }, layer)
      const pill = el('pill', '', { minWidth: '226px', textAlign: 'center' }, row)
      const label = el('row', rich(text), { display: 'inline-block' }, pill)
      fit(label, 340)
      fade(pill, t0 + i, t1 - 0.05)
      fade(label, t0 + i + 0.12, t1 - 0.05)
      if (i < steps.length - 1) {
        pop(
          icon(layer, 240, top + 113, 36, 'none', svg(42, DOWN, 'var(--gold)', 1.7), { border: '3px solid var(--gold)' }),
          t0 + i + 0.4, t1,
        )
      }
    })
    const at = t0 + steps.length - 0.4
    const box = el('card deep abs', '', { top: boxTop + 'px', padding: '18px 14px 18px 20px' }, layer)
    const body = el('box-body', rich(s.text), {}, box)
    blur(box, at, t1)
    return rise(body, at + 0.2, t1 - 0.1)
  },

  /** Small lead, huge gold number, bold tail (Reel 4c, opening). */
  zahl(layer, s, t0, t1) {
    const lead = el('lead shadow abs', rich(s.lead), { left: '48px', bottom: 853.34 - 534 + 'px', width: '330px' }, layer)
    const number = el('number shadow row abs', esc(s.number), { left: '48px', top: '552px', maxWidth: '390px' }, layer)
    const tail = el('tail shadow row abs', rich(s.tail), { left: '48px', top: '634px', maxWidth: '390px' }, layer)
    fit(number, 390)
    fit(tail, 390)
    drift(lead, t0, t1, 26, true)
    drift(number, t0 + 0.05, t1, 34, true)
    drift(tail, t0 + 0.12, t1, -20)
  },

  /** Coral multiplier, thin result, tail (Reel 4c, middle). */
  rechnung(layer, s, t0, t1) {
    const factor = el('factor row abs', esc(s.factor), { left: '48px', top: '534px' }, layer)
    const result = el('result shadow row abs', esc(s.result), { left: '50px', top: '590px', maxWidth: '390px' }, layer)
    const tail = el('result-tail shadow row abs', rich(s.tail), { left: '48px', top: '650px', maxWidth: '390px' }, layer)
    fit(factor, 390)
    fit(result, 390)
    fit(tail, 390)
    wipe(factor, t0 + 0.05, t1 - 0.03, 'var(--coral)')
    digits(result, t0 + 0.5, t1 - 0.05)
    rise(tail, t0 + 0.7, t1 - 0.05)
    show(layer, t0, t1)
  },

  /** End card. variant: button | link | angebot */
  cta(layer, s, t0, t1) {
    const variant = s.variant ?? 'button'
    const last = t1 ?? null
    let at = t0
    if (s.headline) {
      const h = el('headline abs', rich(s.headline), { top: '226px' }, layer)
      fade(h, t0, last)
      at += 0.3
    }
    const logo = el('logo abs', '<img src="assets/logo.png" style="display:block;width:100%">', { top: (variant === 'angebot' ? 469 : 492) + 'px' }, layer)
    if (variant === 'angebot') {
      const bar = el('card deep abs', '', { top: '622px', minHeight: '81px', borderRadius: '3px', padding: '8px 14px 8px 67px' }, layer)
      const body = el('offer', '', {}, bar)
      blur(bar, at, last)
      s.text.split('\n').forEach((line, i) => blur(el('', rich(line), {}, body), at + 0.4 + i * 0.15, last))
      blur(icon(bar, 36, 27, 14.5, 'none', svg(17, CHECK, 'var(--gold)', 2.6), { border: '2px solid var(--gold)' }), at + 0.9, last)
      drop(logo, at + 1.4, last)
      return
    }
    const row = el('abs', '', { left: 0, width: '480px', top: '648px', display: 'flex', justifyContent: 'center' }, layer)
    if (variant === 'link') {
      const [first, ...rest] = s.text.split(' ')
      const b = el('button gradient', `<em>${esc(first)}</em><span>${esc(rest.join(' '))}</span><span class="dot">${svg(14, OUT, '#c9b98a', 2.2)}</span>`, {}, row)
      fit(b, 384)
      show(logo, at, last)
      uncover(b, at, last)
      return
    }
    const b = el('button solid', '', {}, row)
    const text = el('row', rich(s.text), {}, b)
    const arrow = el('', '', { width: '26px', height: '26px', border: '1.6px solid #171a35', borderRadius: '50%', display: 'grid', placeItems: 'center' }, b)
    arrow.innerHTML = svg(12, OUT, '#171a35', 2)
    fit(b, 384)
    fade(b, at + 0.1, last)
    const done = rise(text, at + 0.25, last)
    drop(logo, done + 0.1, last)
    pop(arrow, done + 0.45, last)
  },
}

// Default lengths in seconds, as measured in the originals.
const LENGTHS = { hook: 4.05, mythos: 3.6, realitaet: 3.7, ablauf: 5.85, zahl: 3, rechnung: 6, cta: 4.5 }

function buildStatement(spec) {
  const [from, to] = spec.text_window ?? [0, 9.9]
  const box = el('statement abs', '', {})
  const text = el('', rich(spec.text), {}, box)
  const height = text.offsetHeight
  Object.assign(box.style, { height: height + 12 + 'px', top: 472 + (spec.offset_y ?? 0) - height / 2 + 'px' })
  // t = 0 already shows part of the text, so the first frame is not empty
  tracks.push((t) => {
    const pin = clamp((t - from + 0.05) / 0.45)
    const out = clamp((t - (to - 0.6)) / 0.6)
    set(text, 'transform', `translateY(${r((1 - easeOut(pin)) * height * 1.15 + out ** 4 * (height + 14))}px)`)
  })
  return spec.duration ?? 15
}

function buildCards(spec) {
  const stack = el('stack abs', '')
  for (const c of spec.cards) {
    if (!['title', 'hook', 'point', 'conclusion'].includes(c.style)) throw new Error(`Unknown card style "${c.style}"`)
    el(c.style, rich(c.text), {}, stack)
  }
  // Same centre as the original, but clear of the app's own buttons
  stack.style.top = Math.max(90, 418 - stack.offsetHeight / 2) + 'px'
  return spec.duration ?? 6
}

function buildReel(spec) {
  let t = 0
  spec.scenes.forEach((s, i) => {
    if (!scenes[s.type]) throw new Error(`Unknown scene type "${s.type}". Use: ${Object.keys(scenes).join(', ')}`)
    const length = s.length ?? LENGTHS[s.type]
    const layer = el('scene', '', { zIndex: 1 })
    layer.dataset.name = `${i + 1} (${s.type})`
    const last = i === spec.scenes.length - 1
    const ready = scenes[s.type](layer, s, t, last ? null : t + length)
    if (ready && ready > t + length - 1.2) {
      warnings.push(`scene ${layer.dataset.name}: text is complete only ${r(t + length - ready)}s before the cut. Shorten it or set "length" to at least ${r(ready - t + 1.5)}`)
    }
    t += length
  })
  return t
}

/** Kinetic lines over film clips. Text and clips cut together. A gold phrase
 *  that appears again in the next scene stays on screen across the cut and
 *  glides to its new place. All text keeps clear of the app's own buttons and
 *  of the 35 % at the bottom that Meta asks ads to leave free. */
function buildKinetic(spec) {
  let t = 0
  let previous = []
  el('grade kinetic-shade')
  spec.scenes.forEach((s, i) => {
    const last = i === spec.scenes.length - 1
    const end = last ? null : t + s.length
    const layer = el('scene')
    layer.dataset.name = `${i + 1}`
    const block = el('kinetic abs', '', { fontSize: (s.size ?? 48) + 'px', top: (s.top ?? 380) + 'px' }, layer)
    const lines = s.lines.map((line) => el('line row', rich(line), {}, block))
    const following = last ? '' : spec.scenes[i + 1].lines.join('\n')
    const accents = [...block.querySelectorAll('b')]
    const origin = layer.getBoundingClientRect()
    const place = (b) => {
      const box = b.getBoundingClientRect()
      return [(box.left - origin.left) / 2.25, (box.top - origin.top) / 2.25]
    }
    const places = accents.map(place)
    const staying = accents.filter((b) => following.includes(`**${b.textContent}**`))
    const arriving = new Map(accents.map((b) => [b, previous.find((x) => x.text === b.textContent)]))
    const next = staying.map((b) => ({ text: b.textContent, at: places[accents.indexOf(b)] }))

    // the very first line is already there on frame 0 (thumbnail and hook)
    let at = i === 0 ? -1 : t + 0.12
    let count = 0
    lines.forEach((line, k) => {
      if (k) at = i === 0 && k === 1 ? 0.4 : at + 0.22
      for (const w of words(line)) {
        const b = w.closest('b')
        const n = count++
        const from = b && arriving.get(b) ? null : at
        const stop = end === null || (b && staying.includes(b)) ? null : end - 0.03 - Math.max(0, 5 - n) * 0.03
        if (from !== null) at += 0.13
        track(from ?? -1, 0.6, stop, 0.28, (p, leaving) =>
          set(w, 'transform', `translateY(${r(leaving ? -110 * (1 - p) ** 3 : 110 * (1 - easeOut(p)))}%)`))
      }
    })
    accents.forEach((b, k) => {
      const old = arriving.get(b)
      if (!old) return
      const [dx, dy] = [old.at[0] - places[k][0], old.at[1] - places[k][1]]
      b.style.display = 'inline-block'
      const start = t
      track(start, 0.65, null, 1, (p) => {
        const q = 1 - easeInOut(p)
        set(b, 'transform', `translate(${r(dx * q)}px,${r(dy * q)}px)`)
      })
    })
    let done = at + 0.35
    if (s.cta) {
      const b = el('kinetic-cta', '', {}, block)
      const text = el('', rich(s.cta), {}, b)
      const arrow = el('dot', svg(15, OUT, '#fff', 2.2), {}, b)
      track(done, 0.6, end, 0.3, (p) => {
        const q = easeOut(p)
        set(b, 'clipPath', p >= 1 ? 'none' : `inset(0 ${r(100 * (1 - q))}% 0 0 round 7px)`)
      })
      rise(text, done + 0.2, end, 0.06)
      track(done + 0.75, 0.5, end, 0.2, (p) => set(arrow, 'transform', `scale(${r(easeOut(p))})`))
      done += 1.1
    }
    if (s.logo) {
      const shade = el('grade logo-shade', '', {}, layer)
      const logo = el('kinetic-logo abs', '<img src="assets/logo.png" style="display:block;width:100%">', {}, layer)
      fade(shade, t, end, 0.5)
      fade(logo, t + 0.5, end, 0.6)
    }
    const width = Math.max(...lines.map((l) => l.scrollWidth))
    if (width > 330) warnings.push(`scene ${i + 1}: a line is ${Math.round(width - 330)}px too wide. Break it or lower "size"`)
    if (block.offsetTop + block.offsetHeight > 556) warnings.push(`scene ${i + 1}: text runs into the app's own controls. Use fewer lines or a smaller "size"`)
    if (done > t + s.length - 1.2) warnings.push(`scene ${i + 1}: text is complete only ${r(t + s.length - done)}s before the cut`)
    show(layer, t, end)
    previous = next
    t += s.length
  })
  return t
}

const warnings = []

/** Anything outside the safe area, or running into the disclaimer. */
function checkLayout(spec) {
  if (spec.style === 'kinetic') return // checks itself while building
  const bottom = spec.disclaimer ? 733 : 760
  for (const layer of stage.querySelectorAll('.scene, .stack, .statement')) {
    const range = document.createRange()
    range.selectNodeContents(layer)
    const parts = layer.className.includes('scene') ? [...layer.children] : [layer]
    for (const p of parts) {
      const kids = [p, ...p.querySelectorAll('*')]
      const boxes = kids.map((k) => k.getBoundingClientRect()).filter((b) => b.width && b.width < 1070)
      if (!boxes.length) continue
      const maxY = Math.max(...boxes.map((b) => b.bottom)) / 2.25
      const maxX = Math.max(...boxes.map((b) => b.right)) / 2.25
      const minY = Math.min(...boxes.map((b) => b.top)) / 2.25
      const name = layer.dataset.name ? `scene ${layer.dataset.name}` : spec.style
      if (maxY > bottom) warnings.push(`${name}: text is too long, it runs ${Math.round(maxY - bottom)}px into the bottom area`)
      if (minY < 85) warnings.push(`${name}: text is too tall, it runs into the top area`)
      if (maxX > 446) warnings.push(`${name}: a line is too wide for the card`)
    }
  }
}

window.load = async (spec) => {
  await Promise.all([...document.fonts].map((f) => f.load()))
  const g = spec.grade ?? {}
  if (g.tint) el('grade', '', { background: g.tint })
  if (g.shade !== 0) {
    const s = g.shade ?? (spec.style === 'reel' ? 0.45 : 0)
    if (s) el('grade', '', { background: `linear-gradient(transparent 45%, rgba(0,0,0,${s}) 88%)` })
  }
  const build = { statement: buildStatement, reel: buildReel, cards: buildCards, kinetic: buildKinetic }[spec.style]
  if (!build) throw new Error(`Unknown style "${spec.style}". Use: statement, reel, cards, kinetic`)
  const duration = build(spec)
  if (spec.disclaimer) el('disclaimer abs', `<u>Disclaimer :</u> ${rich(spec.disclaimer)}`, { zIndex: 2 })
  await Promise.all([...document.images].map((i) => i.decode()))
  checkLayout(spec)
  return { duration, warnings: [...new Set(warnings)] }
}

window.seek = (t) => {
  sig = ''
  for (const f of tracks) f(t)
  return sig
}
