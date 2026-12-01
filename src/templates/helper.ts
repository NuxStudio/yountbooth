import type { Category, TemplateConfig } from '../types/template.ts'

type Pal = [bg: string, ink: string, accent: string, frame: string]
type Opts = Partial<Omit<TemplateConfig, 'id' | 'name' | 'category' | 'palette'>> & { title: string }

/** Membuat konfigurasi template dengan nilai default. Semua template berbagi satu engine render. */
export function tpl(id: string, name: string, category: Category, pal: Pal, o: Opts): TemplateConfig {
  return {
    id,
    name,
    category,
    tags: [],
    palette: { bg: pal[0], ink: pal[1], accent: pal[2], frame: pal[3] },
    layout: 'strip',
    border: 'solid',
    pattern: 'none',
    deco: ['sparkle'],
    decoCount: 18,
    font: 'display',
    caption: '',
    titlePos: 'top',
    radius: 6,
    frameStroke: 4,
    gap: 18,
    margin: 40,
    ...o,
  }
}
