import { sourceSize, type PhotoSource } from './canvasRenderer.ts'

export type LookKey =
  | 'original' | 'soft' | 'vintage' | 'warm' | 'cool' | 'pink' | 'film'
  | 'monochrome' | 'dreamy' | 'bw' | 'sepia' | 'glow'

export interface Adjust {
  look: LookKey
  brightness: number // -100..100
  contrast: number // -100..100
  saturation: number // -100..100
  warmth: number // -100..100
  blur: number // 0..10
  grain: number // 0..100
  vignette: number // 0..100
  glow: number // 0..100
}

export const DEFAULT_ADJUST: Adjust = {
  look: 'original', brightness: 0, contrast: 0, saturation: 0, warmth: 0, blur: 0, grain: 0, vignette: 0, glow: 0,
}

export interface CropEdit {
  rotate: number // 0, 90, 180, 270
  zoom: number // 1..3
  panX: number // -100..100
  panY: number // -100..100
}

export const DEFAULT_CROP: CropEdit = { rotate: 0, zoom: 1, panX: 0, panY: 0 }

interface Look {
  label: string
  gray?: number
  sepia?: number
  fade?: number
  tint?: [number, number, number]
  tintAmt?: number
  brightness?: number
  contrast?: number
  saturation?: number
  warmth?: number
  vignette?: number
  grain?: number
  glow?: number
}

export const LOOKS: Record<LookKey, Look> = {
  original: { label: 'Original' },
  soft: { label: 'Soft', contrast: -10, brightness: 6, saturation: -8, glow: 25 },
  vintage: { label: 'Vintage', sepia: 0.35, contrast: -8, fade: 0.12, warmth: 14, vignette: 35, grain: 20 },
  warm: { label: 'Warm', warmth: 28, saturation: 10 },
  cool: { label: 'Cool', warmth: -28, saturation: 4 },
  pink: { label: 'Pink', tint: [255, 150, 180], tintAmt: 0.2, brightness: 5, saturation: 5 },
  film: { label: 'Film', contrast: 12, saturation: -15, fade: 0.08, grain: 35, vignette: 20, warmth: 6 },
  monochrome: { label: 'Monochrome', gray: 1, contrast: 10 },
  dreamy: { label: 'Dreamy', glow: 55, brightness: 8, saturation: 10, tint: [255, 205, 230], tintAmt: 0.08 },
  bw: { label: 'Black & White', gray: 1, contrast: 25, grain: 12 },
  sepia: { label: 'Sepia', sepia: 1 },
  glow: { label: 'Soft Glow', glow: 45, brightness: 4 },
}

function rng(seed: number) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

/** Blur tanpa ctx.filter (tidak didukung semua browser): perkecil lalu perbesar dengan smoothing. */
function blurCanvas(src: HTMLCanvasElement, radius: number): HTMLCanvasElement {
  const f = 1 + radius * 1.6
  const small = makeCanvas(src.width / f, src.height / f)
  const sc = small.getContext('2d')!
  sc.imageSmoothingQuality = 'high'
  sc.drawImage(src, 0, 0, small.width, small.height)
  const out = makeCanvas(src.width, src.height)
  const oc = out.getContext('2d')!
  oc.imageSmoothingQuality = 'high'
  oc.drawImage(small, 0, 0, out.width, out.height)
  return out
}

/** Crop (rotate/zoom/geser) menjadi kanvas w×h, lalu terapkan filter piksel. Dipakai preview dan ekspor. */
export function processPhoto(src: PhotoSource, crop: CropEdit, w: number, h: number, adj: Adjust, seed = 1): HTMLCanvasElement {
  const out = makeCanvas(w, h)
  const ctx = out.getContext('2d')!
  const { w: sw, h: sh } = sourceSize(src)
  if (sw && sh) {
    const sideways = crop.rotate % 180 !== 0
    const ew = sideways ? sh : sw
    const eh = sideways ? sw : sh
    const k = Math.max(out.width / ew, out.height / eh) * crop.zoom
    const px = (crop.panX / 100) * Math.max(0, (ew * k - out.width) / 2)
    const py = (crop.panY / 100) * Math.max(0, (eh * k - out.height) / 2)
    ctx.save()
    ctx.translate(out.width / 2 + px, out.height / 2 + py)
    ctx.rotate((crop.rotate * Math.PI) / 180)
    ctx.drawImage(src, (-sw * k) / 2, (-sh * k) / 2, sw * k, sh * k)
    ctx.restore()
  }

  const L = LOOKS[adj.look]
  const blur = adj.blur
  const glow = Math.min(100, adj.glow + (L.glow ?? 0))
  const br = (adj.brightness + (L.brightness ?? 0)) * 2.55
  const ct = 1 + (adj.contrast + (L.contrast ?? 0)) / 100
  const sat = 1 + (adj.saturation + (L.saturation ?? 0)) / 100
  const warm = (adj.warmth + (L.warmth ?? 0)) * 0.6
  const gray = L.gray ?? 0
  const sepia = L.sepia ?? 0
  const fade = L.fade ?? 0
  const tint = L.tint
  const tintAmt = L.tintAmt ?? 0
  const vig = Math.min(100, adj.vignette + (L.vignette ?? 0)) / 100
  const grain = Math.min(100, adj.grain + (L.grain ?? 0)) * 0.9

  const identity = !blur && !glow && !br && ct === 1 && sat === 1 && !warm && !gray && !sepia && !fade && !tintAmt && !vig && !grain
  if (identity) return out

  let base = out
  if (blur > 0) {
    base = blurCanvas(out, blur)
  }
  const bctx = base.getContext('2d')!
  const img = bctx.getImageData(0, 0, base.width, base.height)
  const d = img.data
  const W = base.width
  const H = base.height
  const rand = rng(seed * 7919)

  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    let r = (d[i] - 128) * ct + 128 + br
    let g = (d[i + 1] - 128) * ct + 128 + br
    let b = (d[i + 2] - 128) * ct + 128 + br

    if (sat !== 1) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      r = lum + (r - lum) * sat
      g = lum + (g - lum) * sat
      b = lum + (b - lum) * sat
    }
    if (warm) {
      r += warm
      g += warm * 0.2
      b -= warm
    }
    if (gray) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      r += (lum - r) * gray
      g += (lum - g) * gray
      b += (lum - b) * gray
    }
    if (sepia) {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b
      const sg = 0.349 * r + 0.686 * g + 0.168 * b
      const sb = 0.272 * r + 0.534 * g + 0.131 * b
      r += (sr - r) * sepia
      g += (sg - g) * sepia
      b += (sb - b) * sepia
    }
    if (tint && tintAmt) {
      r += (tint[0] - r) * tintAmt
      g += (tint[1] - g) * tintAmt
      b += (tint[2] - b) * tintAmt
    }
    if (fade) {
      r = r * (1 - fade) + 70 * fade
      g = g * (1 - fade) + 70 * fade
      b = b * (1 - fade) + 70 * fade
    }
    if (vig) {
      const x = ((p % W) / W - 0.5) * 2
      const y = (Math.floor(p / W) / H - 0.5) * 2
      const dist = Math.sqrt(x * x + y * y) / 1.414
      const f = 1 - vig * dist * dist * 1.2
      r *= f
      g *= f
      b *= f
    }
    if (grain) {
      const n = (rand() - 0.5) * grain
      r += n
      g += n
      b += n
    }
    d[i] = r < 0 ? 0 : r > 255 ? 255 : r
    d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g
    d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b
  }
  bctx.putImageData(img, 0, 0)

  if (glow > 0) {
    const halo = blurCanvas(base, 6)
    bctx.save()
    bctx.globalCompositeOperation = 'screen'
    bctx.globalAlpha = (glow / 100) * 0.6
    bctx.drawImage(halo, 0, 0)
    bctx.restore()
  }
  return base
}
