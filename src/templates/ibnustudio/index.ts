import type { Category, DecoKind, FontKey, Pattern } from '../../types/template.ts'
import { tpl } from '../helper.ts'

const categoryMap: Record<string, Category> = {
  Cewek: 'cute',
  Cowok: 'korean',
  Pacaran: 'couple',
  'Double Date': 'couple',
  Bestie: 'cute',
}

const patternMap: Record<string, Pattern> = {
  dots: 'dots',
  stripes: 'stripes',
  checker: 'checker',
  grid: 'grid',
  stars: 'halftone',
  flowers: 'dots',
  hearts: 'dots',
  confetti: 'halftone',
  tape: 'lines',
  waves: 'lines',
  film: 'lines',
  none: 'none',
}

const decoMap: Record<string, DecoKind[]> = {
  hearts: ['heart'],
  film: ['sparkle'],
  checker: ['star'],
  dots: ['sparkle'],
  stars: ['star', 'sparkle'],
  flowers: ['flower'],
  stripes: ['sparkle'],
  tape: ['heart'],
  waves: ['cloud'],
  confetti: ['sparkle', 'candy'],
  grid: ['sparkle'],
  none: ['sparkle'],
}

const rawTemplates = [
  ['Sweet Pink', ['Cewek', 'Bestie'], 'strip', ['#ffdbe8', '#ffb1cd'], '#7a2146', '#ff5c8a', '#fff', 'hearts', 'Cute Moments', undefined],
  ['Midnight Film', ['Cowok'], 'strip', ['#1b1e2b', '#090a10'], '#f1f1f1', '#9fb4ff', '#f1f1f1', 'film', 'NIGHT SHOT', 'Poppins'],
  ['Love Story', ['Pacaran'], 'strip', ['#c61f45', '#7d0f2e'], '#fff', '#ffd1dc', '#fff', 'hearts', 'Love Story', undefined],
  ['Double Date', ['Double Date'], 'grid', ['#daf6ea', '#bde8f6'], '#16505e', '#2bb3a3', '#fff', 'checker', 'Double Date', undefined],
  ['Besties Forever', ['Bestie', 'Cewek'], 'strip', ['#ffe66e', '#ffb54a'], '#5a3000', '#ff7a00', '#fff', 'dots', 'Besties Forever', undefined],
  ['Classic Booth', ['Cowok', 'Cewek', 'Pacaran', 'Double Date', 'Bestie'], 'strip', ['#ffffff', '#efefef'], '#111', '#111', '#111', 'none', 'PHOTOBOOTH', 'Poppins'],
  ['Lavender Dream', ['Cewek'], 'grid', ['#eaddff', '#cdbcff'], '#493a86', '#8f6bff', '#fff', 'stars', 'Dreamy Day', undefined],
  ['Sporty Blue', ['Cowok', 'Bestie'], 'strip', ['#2262ff','#0b2e9c'], '#fff', '#a9c8ff', '#fff', 'stripes', 'SQUAD GOALS', 'Poppins'],
  ['Polaroid Cream', ['Bestie', 'Pacaran', 'Double Date'], 'grid', ['#fbf3e4', '#f0e0c4'], '#5b4630', '#c58b4e', '#fff', 'tape', 'Our Memories', undefined],
  ['Cherry Date', ['Pacaran', 'Double Date'], 'grid', ['#fff1ec', '#ffd5cb'], '#a01c33', '#e0334f', '#fff', 'hearts', 'Date Night', undefined],
  ['Peach Blossom', ['Cewek'], 'strip', ['#ffe6da', '#ffc6b0'], '#8a3b2a', '#ff8f6b', '#fff', 'flowers', 'Blossom', undefined],
  ['Mint Fresh', ['Cewek', 'Bestie'], 'strip', ['#d6f7e8', '#a9e8cf'], '#1d5a45', '#2fbf8f', '#fff', 'dots', 'Fresh Vibes', undefined],
  ['Y2K Chrome', ['Cewek', 'Bestie'], 'grid', ['#e9eaf7', '#c9cdf0'], '#3a3f8f', '#7b84ff', '#fff', 'stars', 'Y2K Baby', undefined],
  ['Matcha Garden', ['Cewek', 'Pacaran'], 'grid', ['#e4f0d8', '#c2dba5'], '#3d5a22', '#79a84a', '#fff', 'flowers', 'Matcha Day', undefined],
  ['Gamer Neon', ['Cowok', 'Bestie'], 'strip', ['#1a0f33', '#0a0618'], '#f4eaff', '#a66bff', '#f4eaff', 'grid', 'PLAYER 1', 'Poppins'],
  ['Street Black', ['Cowok'], 'grid', ['#1c1c1c', '#0a0a0a'], '#ffd400', '#ffd400', '#fff', 'stripes', 'STREET', 'Poppins'],
  ['Ocean Breeze', ['Cowok', 'Bestie'], 'strip', ['#c9f0ff', '#7cd0ee'], '#0b4a63', '#1b9fd0', '#fff', 'waves', 'Ocean Trip', undefined],
  ['Forever Us', ['Pacaran'], 'strip', ['#fff3e3', '#f3d9b8'], '#7a4a1c', '#d49a45', '#fff', 'hearts', 'Forever Us', undefined],
  ['Rose Gold', ['Pacaran', 'Cewek'], 'grid', ['#f8dede', '#e9b9b4'], '#7d3a3a', '#c98b84', '#fff', 'stars', 'Rose Gold', undefined],
  ['Couple Goals', ['Pacaran', 'Double Date'], 'strip', ['#f5d0ff', '#ff9fc5'], '#6a1b6e', '#d63fa0', '#fff', 'confetti', 'Couple Goals', undefined],
  ['Double Trouble', ['Double Date', 'Bestie'], 'strip', ['#ffd9a8', '#9fe3d9'], '#5a3a00', '#ff8a1f', '#fff', 'checker', 'Double Trouble', undefined],
  ['Squad Party', ['Bestie', 'Double Date'], 'grid', ['#fff2b8', '#ffc8dd'], '#4a2a5e', '#ff4f8b', '#fff', 'confetti', 'Squad Party', undefined],
  ['Retro 90s', ['Bestie', 'Cowok'], 'strip', ['#fff0d0', '#ffd08a'], '#4a2b00', '#e8590c', '#fff', 'stripes', 'Retro 90s', undefined],
  ['Sunset Vibes', ['Cewek', 'Bestie', 'Pacaran'], 'strip', ['#ffd1a3', '#ff8fa3'], '#7a1f3d', '#ff6b6b', '#fff', 'waves', 'Sunset', undefined],
  ['Black & Gold', ['Pacaran', 'Double Date', 'Cowok'], 'grid', ['#1d1a14', '#0b0a07'], '#e8c66a', '#e8c66a', '#e8c66a', 'stars', 'Classy Night', 'Poppins'],
  ['Sky Cloud', ['Cewek', 'Bestie'], 'strip', ['#dff1ff', '#b5dcff'], '#24508a', '#5aa7f0', '#fff', 'dots', 'Sky High', undefined],
]

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export const ibnuStudio = rawTemplates.map((item) => {
  const [name, categories, layout, colors, ink, accent, frame, decoration, title, fontName] = item as [
    string, string[], 'strip' | 'grid', string[], string, string, string, string, string, 'Poppins' | undefined
  ]
  const category = categoryMap[categories[0]]
  const font: FontKey = fontName === 'Poppins' ? 'impact' : 'display'

  return tpl(`ibnu-${slug(name)}`, name, category, [colors[0], ink, accent, frame], {
    title,
    caption: 'captured moments',
    layout,
    pattern: patternMap[decoration] ?? 'none',
    deco: decoMap[decoration] ?? ['sparkle'],
    font,
  })
})
