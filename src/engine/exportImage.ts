import type { Overlay, TemplateConfig } from '../types/template.ts'
import { loadTemplateFonts, loadOverlayImages, loadStripBackground, renderStrip, type PhotoSource } from './canvasRenderer.ts'

export type ExportFormat = 'png' | 'jpg'

export interface ExportOptions {
  count: number
  footerText?: string
  format: ExportFormat
  /** 2 = dua kali ukuran dasar, cukup tajam untuk dicetak */
  scale?: number
  overlays?: Overlay[]
  stripBackground?: string
}

export async function exportStrip(tpl: TemplateConfig, photos: PhotoSource[], o: ExportOptions): Promise<Blob> {
  await loadTemplateFonts()
  await loadOverlayImages(o.overlays)
  await loadStripBackground(o.stripBackground)
  const canvas = document.createElement('canvas')
  renderStrip(canvas, tpl, { photos, count: o.count, footerText: o.footerText, scale: o.scale ?? 2, overlays: o.overlays, stripBackground: o.stripBackground })
  const mime = o.format === 'png' ? 'image/png' : 'image/jpeg'
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), mime, 0.93)
  })
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
