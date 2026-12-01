import { useEffect, useRef } from 'react'
import { renderStrip, type PhotoSource } from '@/engine/canvasRenderer'
import type { TemplateConfig } from '@/types/template'

interface Props {
  template: TemplateConfig
  count?: number
  scale?: number
  photos?: (PhotoSource | null)[]
  footerText?: string
  className?: string
}

const FONTS = [
  '700 20px "Playfair Display"',
  'italic 600 20px "Cormorant Garamond"',
  'italic 500 20px "Cormorant Garamond"',
  '500 20px "DM Sans"',
  '700 20px "DM Sans"',
]

/** Thumbnail dan pratinjau memakai renderStrip yang sama dengan ekspor, jadi hasilnya identik. */
export default function TemplateCanvas({ template, count = 4, scale = 0.5, photos, footerText, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let cancelled = false
    const draw = () => {
      if (!cancelled && ref.current) renderStrip(ref.current, template, { count, scale, photos, footerText })
    }
    draw() // gambar dulu dengan font cadangan agar tidak kosong
    Promise.all(FONTS.map((f) => document.fonts.load(f))).then(draw, () => undefined)
    return () => {
      cancelled = true
    }
  }, [template, count, scale, photos, footerText])

  return <canvas ref={ref} className={className} role="img" aria-label={`Preview of ${template.name} photo strip`} />
}
