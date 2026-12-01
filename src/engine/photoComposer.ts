import { drawCover, type PhotoSource } from './canvasRenderer.ts'

/** Satu bingkai LDR: foto semua peserta berdampingan dalam satu frame (kiri ke kanan). */
export function composeSplitFrame(images: PhotoSource[], w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx || images.length === 0) return c
  const slot = w / images.length
  images.forEach((img, i) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(i * slot, 0, slot, h)
    ctx.clip()
    drawCover(ctx, img, { x: i * slot, y: 0, w: slot, h })
    ctx.restore()
  })
  return c
}
