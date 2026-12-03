export type Category = 'korean' | 'cute' | 'couple' | 'vintage' | 'minimal' | 'creative' | 'special'
export type Layout = 'strip' | 'grid' | 'polaroid'
export type BorderStyle = 'none' | 'solid' | 'double' | 'dashed' | 'dotted' | 'scallop' | 'film'
export type Pattern = 'none' | 'dots' | 'stripes' | 'checker' | 'grid' | 'halftone' | 'lines'
export type DecoKind =
  | 'heart' | 'star' | 'flower' | 'bow' | 'bunny' | 'bear' | 'sparkle'
  | 'cloud' | 'candy' | 'leaf' | 'doodle' | 'smiley'
  | 'chrome-sparkles' | 'chrome-star' | 'star-glasses' | 'mustache'
  | 'cherries' | 'pixel-star' | 'chrome-orbit' | 'pixel-bow'
export type FontKey = 'display' | 'script' | 'body' | 'type' | 'impact' | 'hand'
export type Tag = 'featured' | 'popular' | 'new'

export interface Palette {
  bg: string
  ink: string
  accent: string
  /** warna isi bingkai foto saat belum ada foto */
  frame: string
}

export interface TemplateConfig {
  id: string
  name: string
  category: Category
  tags: Tag[]
  palette: Palette
  layout: Layout
  border: BorderStyle
  pattern: Pattern
  deco: DecoKind[]
  decoCount: number
  font: FontKey
  title: string
  caption: string
  titlePos: 'top' | 'bottom'
  radius: number
  frameStroke: number
  gap: number
  margin: number
}

export const CATEGORY_LABELS: Record<Category, string> = {
  korean: 'Korean Aesthetic',
  cute: 'Cute & Kawaii',
  couple: 'Couple & Romantic',
  vintage: 'Vintage & Retro',
  minimal: 'Minimalist',
  creative: 'Fun & Creative',
  special: 'Special Collection',
}

/** Stiker atau teks yang diletakkan pengguna di atas strip (koordinat = piksel strip, skala 1). */
export interface Overlay {
  id: string
  kind: 'sticker' | 'image' | 'text'
  deco?: DecoKind
  text?: string
  src?: string
  x: number
  y: number
  size: number
  rot: number
  color: string
}
