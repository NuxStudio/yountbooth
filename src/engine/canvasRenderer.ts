import type { BorderStyle, FontKey, Overlay, Pattern, TemplateConfig } from '../types/template.ts'
import { drawers } from './decorations.ts'

export type PhotoSource = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap

export interface RenderOptions {
  /** foto per bingkai; null/undefined = tampilkan placeholder */
  photos?: (PhotoSource | null | undefined)[]
  /** jumlah bingkai: 2, 3, 4, atau 6 */
  count?: number
  /** teks tanggal / nama di footer, kosong = tidak ditampilkan */
  footerText?: string
  /** skala piksel. 1 = ukuran asli (ekspor), <1 untuk thumbnail */
  scale?: number
  /** stiker dan teks tambahan dari editor */
  overlays?: Overlay[]
  /** gambar latar belakang strip dari URL */
  stripBackground?: string
}

export interface Rect { x: number; y: number; w: number; h: number }
interface Frame extends Rect { rot: number; photo: Rect }

export interface StripGeometry {
  width: number
  height: number
  frames: Frame[]
  titleBox: Rect
  footerBox: Rect
}

export const FONT_STACKS: Record<FontKey, string> = {
  display: '"Playfair Display", Georgia, serif',
  script: '"Cormorant Garamond", Georgia, serif',
  body: '"DM Sans", system-ui, sans-serif',
  type: '"Courier New", Courier, monospace',
  impact: 'Impact, "Arial Black", sans-serif',
  hand: '"Comic Sans MS", "Chalkboard SE", cursive',
}

/** Menghitung posisi semua elemen. Dipakai sama persis oleh thumbnail dan ekspor. */
export function computeGeometry(tpl: TemplateConfig, count = 4): StripGeometry {
  const n = Math.max(1, count)
  const m = tpl.margin
  const polaroid = tpl.layout === 'polaroid'
  const cols = tpl.layout === 'grid' ? 2 : 1
  const cw = polaroid ? 380 : 400
  const ch = polaroid ? 350 : 300
  const topH = tpl.titlePos === 'top' ? 100 : 36
  const botH = tpl.titlePos === 'bottom' ? 140 : 90
  const rows = Math.ceil(n / cols)

  const width = 2 * m + cols * cw + (cols - 1) * tpl.gap
  const height = m + topH + rows * ch + (rows - 1) * tpl.gap + botH + m

  const frames: Frame[] = []
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, n - row * cols)
    const col = i % cols
    const offset = ((cols - inRow) * (cw + tpl.gap)) / 2
    const x = m + offset + col * (cw + tpl.gap)
    const y = m + topH + row * (ch + tpl.gap)
    const photo: Rect = polaroid
      ? { x: x + 20, y: y + 20, w: cw - 40, h: Math.round(((cw - 40) * 3) / 4) }
      : { x, y, w: cw, h: ch }
    frames.push({ x, y, w: cw, h: ch, rot: polaroid ? (i % 2 === 0 ? -0.025 : 0.025) : 0, photo })
  }

  const titleBox: Rect =
    tpl.titlePos === 'top'
      ? { x: m, y: m, w: width - 2 * m, h: topH }
      : { x: m, y: height - m - botH, w: width - 2 * m, h: botH - 30 }
  const footerBox: Rect =
    tpl.titlePos === 'top'
      ? { x: m, y: height - m - botH, w: width - 2 * m, h: botH }
      : { x: m, y: height - m - 34, w: width - 2 * m, h: 34 }

  return { width, height, frames, titleBox, footerBox }
}

function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function roundedPath(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  c.beginPath()
  c.moveTo(x + rr, y)
  c.arcTo(x + w, y, x + w, y + h, rr)
  c.arcTo(x + w, y + h, x, y + h, rr)
  c.arcTo(x, y + h, x, y, rr)
  c.arcTo(x, y, x + w, y, rr)
  c.closePath()
}

export function sourceSize(src: PhotoSource): { w: number; h: number } {
  if (typeof HTMLVideoElement !== 'undefined' && src instanceof HTMLVideoElement) {
    return { w: src.videoWidth, h: src.videoHeight }
  }
  if (typeof HTMLImageElement !== 'undefined' && src instanceof HTMLImageElement) {
    return { w: src.naturalWidth, h: src.naturalHeight }
  }
  return { w: src.width, h: src.height }
}

export function drawCover(c: CanvasRenderingContext2D, src: PhotoSource, r: Rect) {
  const { w: sw, h: sh } = sourceSize(src)
  if (!sw || !sh) return
  const k = Math.max(r.w / sw, r.h / sh)
  const dw = sw * k
  const dh = sh * k
  c.drawImage(src, r.x + (r.w - dw) / 2, r.y + (r.h - dh) / 2, dw, dh)
}

function drawPlaceholder(c: CanvasRenderingContext2D, r: Rect, fill: string, ink: string) {
  c.fillStyle = fill
  c.fillRect(r.x, r.y, r.w, r.h)
  c.save()
  c.globalAlpha = 0.28
  c.fillStyle = ink
  c.beginPath()
  c.arc(r.x + r.w / 2, r.y + r.h * 0.4, r.h * 0.16, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.ellipse(r.x + r.w / 2, r.y + r.h * 0.95, r.w * 0.28, r.h * 0.36, 0, Math.PI, Math.PI * 2)
  c.fill()
  c.restore()
}

function drawPattern(c: CanvasRenderingContext2D, kind: Pattern, W: number, H: number, color: string) {
  if (kind === 'none') return
  c.save()
  c.strokeStyle = color
  c.fillStyle = color
  c.lineWidth = 1.5
  if (kind === 'dots') {
    c.globalAlpha = 0.16
    for (let y = 14; y < H; y += 28) for (let x = 14; x < W; x += 28) {
      c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill()
    }
  } else if (kind === 'stripes') {
    c.globalAlpha = 0.12
    c.lineWidth = 8
    for (let i = -H; i < W; i += 28) {
      c.beginPath(); c.moveTo(i, H); c.lineTo(i + H, 0); c.stroke()
    }
  } else if (kind === 'checker') {
    c.globalAlpha = 0.12
    for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) {
      if (((x + y) / 40) % 2 === 0) c.fillRect(x, y, 40, 40)
    }
  } else if (kind === 'grid') {
    c.globalAlpha = 0.14
    for (let x = 0; x <= W; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() }
    for (let y = 0; y <= H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  } else if (kind === 'halftone') {
    c.globalAlpha = 0.2
    for (let y = 10; y < H; y += 20) for (let x = (y / 20) % 2 ? 0 : 10; x < W; x += 20) {
      c.beginPath(); c.arc(x, y, 1 + (y / H) * 5, 0, Math.PI * 2); c.fill()
    }
  } else if (kind === 'lines') {
    c.globalAlpha = 0.12
    for (let y = 26; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  }
  c.restore()
}

function drawBorder(c: CanvasRenderingContext2D, kind: BorderStyle, W: number, H: number, ink: string, accent: string, bg: string) {
  if (kind === 'none') return
  c.save()
  c.strokeStyle = accent
  c.fillStyle = accent
  if (kind === 'solid') {
    c.lineWidth = 6
    c.strokeRect(10, 10, W - 20, H - 20)
  } else if (kind === 'double') {
    c.lineWidth = 3
    c.strokeRect(10, 10, W - 20, H - 20)
    c.strokeRect(19, 19, W - 38, H - 38)
  } else if (kind === 'dashed' || kind === 'dotted') {
    c.lineWidth = 4
    c.lineCap = 'round'
    c.setLineDash(kind === 'dashed' ? [16, 12] : [1, 12])
    c.strokeRect(14, 14, W - 28, H - 28)
  } else if (kind === 'scallop') {
    const r = 9
    const step = 22
    for (let x = step / 2; x < W; x += step) {
      c.beginPath(); c.arc(x, 0, r, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.arc(x, H, r, 0, Math.PI * 2); c.fill()
    }
    for (let y = step / 2; y < H; y += step) {
      c.beginPath(); c.arc(0, y, r, 0, Math.PI * 2); c.fill()
      c.beginPath(); c.arc(W, y, r, 0, Math.PI * 2); c.fill()
    }
  } else if (kind === 'film') {
    c.fillStyle = ink === '#000000' ? '#000' : '#0b0908'
    c.fillRect(0, 0, 34, H)
    c.fillRect(W - 34, 0, 34, H)
    c.fillStyle = bg
    for (let y = 14; y < H - 10; y += 30) {
      roundedPath(c, 10, y, 14, 18, 3); c.fill()
      roundedPath(c, W - 24, y, 14, 18, 3); c.fill()
    }
  }
  c.restore()
}

function fitText(c: CanvasRenderingContext2D, text: string, family: string, weight: string, size: number, maxW: number): number {
  let s = size
  while (s > 12) {
    c.font = `${weight} ${s}px ${family}`
    if (c.measureText(text).width <= maxW) break
    s -= 2
  }
  return s
}

function overlaps(a: Rect, b: Rect, pad: number) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y
}

function drawDecorations(c: CanvasRenderingContext2D, tpl: TemplateConfig, geo: StripGeometry) {
  if (tpl.deco.length === 0 || tpl.decoCount === 0) return
  const rand = rng(hashSeed(tpl.id))
  const blocked: Rect[] = [...geo.frames.map((f) => ({ x: f.x, y: f.y, w: f.w, h: f.h })), geo.titleBox, geo.footerBox]
  const placed: Rect[] = []
  const edge = tpl.border === 'film' ? 40 : 22
  let tries = 0
  let i = 0
  while (placed.length < tpl.decoCount && tries < 900) {
    tries++
    const s = 11 + rand() * 12
    const box: Rect = { x: edge + rand() * (geo.width - 2 * edge - 2 * s), y: edge + rand() * (geo.height - 2 * edge - 2 * s), w: 2 * s, h: 2 * s }
    if (blocked.some((b) => overlaps(box, b, 4)) || placed.some((p) => overlaps(box, p, 6))) continue
    placed.push(box)
    const kind = tpl.deco[i % tpl.deco.length]
    const useInk = i % 4 === 3
    c.save()
    c.translate(box.x + s, box.y + s)
    c.rotate((rand() - 0.5) * 0.9)
    c.globalAlpha = 0.9
    drawers[kind](c, s, useInk ? tpl.palette.ink : tpl.palette.accent, tpl.palette.bg)
    c.restore()
    i++
  }
}

function drawDetailedTheme(c: CanvasRenderingContext2D, tpl: TemplateConfig, geo: StripGeometry) {
  const id = tpl.id
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  if (id.includes('postal') || id.includes('airmail')) {
    c.strokeStyle = 'rgba(54,95,135,.55)'; c.lineWidth = 3
    for (let y = 38; y < geo.height - 30; y += 86) {
      c.beginPath(); c.moveTo(18, y); c.lineTo(geo.width - 18, y); c.stroke()
    }
    c.fillStyle = 'rgba(255,255,255,.82)'; c.strokeStyle = '#d3c39f'; c.lineWidth = 2
    c.fillRect(18, 18, 70, 82); c.strokeRect(18, 18, 70, 82)
    c.beginPath(); c.arc(53, 53, 22, 0, Math.PI * 2); c.stroke()
    c.fillStyle = '#c3424f'; c.font = '700 13px "DM Sans", sans-serif'; c.fillText('AIR', 53, 56)
    c.strokeStyle = 'rgba(45,45,45,.18)'; c.setLineDash([8, 7])
    c.beginPath(); c.moveTo(96, 40); c.quadraticCurveTo(geo.width - 35, 58, geo.width - 22, 32); c.stroke()
    c.setLineDash([])
  }

  if (id.includes('valentine') || id.includes('crimson')) {
    c.globalAlpha = .78
    c.fillStyle = '#f7e8d8'; c.strokeStyle = '#7d1f32'; c.lineWidth = 3
    const x = geo.width - 74, y = 34
    c.beginPath(); c.moveTo(x, y + 12); c.bezierCurveTo(x - 38, y - 22, x - 48, y + 34, x, y + 54); c.bezierCurveTo(x + 48, y + 34, x + 38, y - 22, x, y + 12); c.fill(); c.stroke()
    c.globalAlpha = 1
    c.fillStyle = 'rgba(255,255,255,.12)'
    for (let y2 = 130; y2 < geo.height - 100; y2 += 150) c.fillRect(24, y2, geo.width - 48, 2)
  }

  if (id.includes('camera') || id.includes('cherish')) {
    c.fillStyle = '#f7f4ec'; c.strokeStyle = '#5e5152'; c.lineWidth = 3
    c.fillRect(20, 16, geo.width - 40, 58); c.strokeRect(20, 16, geo.width - 40, 58)
    c.fillStyle = '#242126'; c.beginPath(); c.arc(geo.width * .5, 45, 18, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#b52135'; c.beginPath(); c.arc(geo.width * .5, 45, 8, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#b52135'; c.lineWidth = 4
    c.beginPath(); c.moveTo(40, geo.height - 55); c.lineTo(geo.width - 40, geo.height - 55); c.stroke()
  }

  if (id.includes('film') || id.includes('darkroom') || id.includes('cherish')) {
    c.fillStyle = '#111216'
    for (let y = 12; y < geo.height; y += 30) { c.beginPath(); c.arc(14, y, 5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(geo.width - 14, y, 5, 0, Math.PI * 2); c.fill() }
  }

  c.restore()
}

/** Menggambar strip foto ke canvas. Thumbnail dan hasil ekspor memakai fungsi yang sama. */
export function renderStrip(canvas: HTMLCanvasElement, tpl: TemplateConfig, opts: RenderOptions = {}): void {
  const count = opts.count ?? 4
  const scale = opts.scale ?? 1
  const geo = computeGeometry(tpl, count)
  canvas.width = Math.round(geo.width * scale)
  canvas.height = Math.round(geo.height * scale)
  const c = canvas.getContext('2d')
  if (!c) return
  c.setTransform(scale, 0, 0, scale, 0, 0)
  const p = tpl.palette
  const family = FONT_STACKS[tpl.font]

  c.fillStyle = p.bg
  c.fillRect(0, 0, geo.width, geo.height)
  const background = opts.stripBackground ? stripBackgroundCache.get(opts.stripBackground) : undefined
  if (background) {
    drawCover(c, background, { x: 0, y: 0, w: geo.width, h: geo.height })
  } else {
    drawPattern(c, tpl.pattern, geo.width, geo.height, p.accent)
  }
  drawBorder(c, tpl.border, geo.width, geo.height, p.ink, p.accent, p.bg)
  drawDetailedTheme(c, tpl, geo)
  drawDecorations(c, tpl, geo)

  geo.frames.forEach((f, i) => {
    c.save()
    c.translate(f.x + f.w / 2, f.y + f.h / 2)
    c.rotate(f.rot)
    c.translate(-(f.x + f.w / 2), -(f.y + f.h / 2))

    if (tpl.layout === 'polaroid') {
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.25)'
      c.shadowBlur = 14
      c.shadowOffsetY = 4
      c.fillStyle = '#fffdf7'
      c.fillRect(f.x, f.y, f.w, f.h)
      c.restore()
    }

    c.save()
    roundedPath(c, f.photo.x, f.photo.y, f.photo.w, f.photo.h, tpl.radius)
    c.clip()
    const src = opts.photos?.[i]
    if (src) drawCover(c, src, f.photo)
    else drawPlaceholder(c, f.photo, p.frame, p.ink)
    c.restore()

    if (tpl.frameStroke > 0) {
      c.strokeStyle = p.ink
      c.lineWidth = tpl.frameStroke
      roundedPath(c, f.photo.x, f.photo.y, f.photo.w, f.photo.h, tpl.radius)
      c.stroke()
    }
    c.restore()
  })

  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const weight = tpl.font === 'script' ? 'italic 600' : tpl.font === 'impact' ? '400' : '700'
  const tb = geo.titleBox
  const ts = fitText(c, tpl.title, family, weight, tpl.titlePos === 'top' ? 46 : 42, tb.w)
  c.fillStyle = p.ink
  c.font = `${weight} ${ts}px ${family}`
  const titleY = tpl.titlePos === 'top' ? tb.y + tb.h / 2 : tb.y + 36
  c.fillText(tpl.title, tb.x + tb.w / 2, titleY)

  const fb = geo.footerBox
  c.fillStyle = p.accent
  const capSize = fitText(c, tpl.caption || ' ', family, 'italic 500', 24, fb.w)
  c.font = `italic 500 ${capSize}px ${family}`
  if (tpl.titlePos === 'top') {
    const lines = [tpl.caption, opts.footerText ?? ''].filter(Boolean)
    lines.forEach((t, idx) => {
      c.fillStyle = idx === 0 ? p.accent : p.ink
      c.font = idx === 0 ? `italic 500 ${capSize}px ${family}` : `500 18px ${FONT_STACKS.body}`
      c.fillText(t, fb.x + fb.w / 2, fb.y + fb.h / 2 + (lines.length === 2 ? (idx === 0 ? -14 : 16) : 0))
    })
  } else {
    c.fillStyle = p.accent
    c.font = `italic 500 ${capSize}px ${family}`
    c.fillText(tpl.caption, tb.x + tb.w / 2, titleY + 44)
    if (opts.footerText) {
      c.fillStyle = p.ink
      c.font = `500 18px ${FONT_STACKS.body}`
      c.fillText(opts.footerText, fb.x + fb.w / 2, fb.y + fb.h / 2)
    }
  }

  for (const o of opts.overlays ?? []) {
    c.save()
    c.translate(o.x, o.y)
    c.rotate(o.rot)
    if (o.kind === 'sticker' && o.deco) {
      drawers[o.deco](c, o.size, o.color, p.bg)
    } else if (o.kind === 'text' && o.text) {
      c.fillStyle = o.color
      c.font = `700 ${o.size}px ${family}`
      c.fillText(o.text, 0, 0)
    } else if (o.kind === 'image' && o.src) {
      const img = overlayImageCache.get(o.src)
      if (img) {
        const iw = 'naturalWidth' in img ? img.naturalWidth : img.width
        const ih = 'naturalHeight' in img ? img.naturalHeight : img.height
        if (iw && ih) {
          const scale = Math.min(o.size / iw, o.size / ih)
          const w = iw * scale
          const h = ih * scale
          c.drawImage(img, -w / 2, -h / 2, w, h)
        }
      }
    }
    c.restore()
  }
}


const FONT_LOADS = [
  '700 20px "Playfair Display"',
  'italic 600 20px "Cormorant Garamond"',
  'italic 500 20px "Cormorant Garamond"',
  '500 20px "DM Sans"',
  '700 20px "DM Sans"',
]

/** Pastikan font web sudah siap sebelum menggambar ke canvas. */
export async function loadTemplateFonts(): Promise<void> {
  try {
    await Promise.all(FONT_LOADS.map((f) => document.fonts.load(f)))
  } catch {
    /* font cadangan dipakai */
  }
}

const overlayImageCache = new Map<string, HTMLImageElement | HTMLCanvasElement>()
const stripBackgroundCache = new Map<string, HTMLImageElement>()

export function loadStripBackground(src?: string): Promise<void> {
  if (!src) return Promise.resolve()
  if (stripBackgroundCache.has(src)) return Promise.resolve()
  return new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      stripBackgroundCache.set(src, image)
      document.dispatchEvent(new CustomEvent('yountbooth:overlay-loaded'))
      resolve()
    }
    image.onerror = () => resolve()
    image.src = src
  })
}

function removeStickerBackground(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return canvas
  ctx.drawImage(image, 0, 0)

  try {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = data.data
    let hasAlpha = false
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 250) { hasAlpha = true; break }
    }

    if (!hasAlpha) {
      const w = canvas.width
      const h = canvas.height
      const samples = [0, w - 1, (h - 1) * w, h * w - 1]
      let r = 0, g = 0, b = 0
      for (const index of samples) {
        const p = index * 4
        r += pixels[p]; g += pixels[p + 1]; b += pixels[p + 2]
      }
      r = Math.round(r / samples.length); g = Math.round(g / samples.length); b = Math.round(b / samples.length)

      const matches = (p: number) => {
        return Math.abs(pixels[p] - r) + Math.abs(pixels[p + 1] - g) + Math.abs(pixels[p + 2] - b) < 95
      }
      const seen = new Uint8Array(w * h)
      const queue = new Int32Array(w * h)
      let head = 0
      let tail = 0
      const addEdge = (x: number, y: number) => {
        const index = y * w + x
        if (!seen[index]) { seen[index] = 1; queue[tail++] = index }
      }
      for (let x = 0; x < w; x++) { addEdge(x, 0); addEdge(x, h - 1) }
      for (let y = 0; y < h; y++) { addEdge(0, y); addEdge(w - 1, y) }

      while (head < tail) {
        const index = queue[head++]
        const p = index * 4
        if (!matches(p)) continue
        pixels[p + 3] = 0
        const x = index % w
        const y = Math.floor(index / w)
        if (x > 0 && !seen[index - 1]) { seen[index - 1] = 1; queue[tail++] = index - 1 }
        if (x + 1 < w && !seen[index + 1]) { seen[index + 1] = 1; queue[tail++] = index + 1 }
        if (y > 0 && !seen[index - w]) { seen[index - w] = 1; queue[tail++] = index - w }
        if (y + 1 < h && !seen[index + w]) { seen[index + w] = 1; queue[tail++] = index + w }
      }
    }
    ctx.putImageData(data, 0, 0)
  } catch {
    // Leave the original image if the host blocks pixel access.
  }
  return canvas
}

export function loadOverlayImages(overlays: Overlay[] = []): Promise<void> {
  const sources = [...new Set(overlays.filter((o) => o.kind === 'image' && o.src).map((o) => o.src!))]
  return Promise.all(sources.map((src) => new Promise<void>((resolve) => {
    const cached = overlayImageCache.get(src)
    if (cached) { resolve(); return }
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      const processed = removeStickerBackground(image)
      overlayImageCache.set(src, processed)
      document.dispatchEvent(new CustomEvent('yountbooth:overlay-loaded'))
      resolve()
    }
    image.onerror = () => resolve()
    image.src = src
  }))).then(() => undefined)
}
