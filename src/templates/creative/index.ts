import { tpl } from '../helper.ts'

export const creative = [
  tpl('comic-pop', 'Comic Pop', 'creative', ['#FFD93D', '#111111', '#FF3B3B', '#FFFFFF'], {
    title: 'POW!', caption: 'what a shot', font: 'impact', layout: 'grid', pattern: 'halftone', deco: ['star'], radius: 0,
    frameStroke: 8, tags: ['popular', 'new'],
  }),
  tpl('sticker-bomb', 'Sticker Bomb', 'creative', ['#8EE3EF', '#1B1B3A', '#FF6B9E', '#FFFFFF'], {
    title: 'Sticker Bomb', caption: 'peel and stick', font: 'hand', border: 'none',
    deco: ['heart', 'star', 'smiley', 'flower', 'bow'], decoCount: 36, radius: 12,
  }),
  tpl('doodle-party', 'Doodle Party', 'creative', ['#FFFFFF', '#2D2D2D', '#FF7A59', '#FFF8F0'], {
    title: 'Doodle Party', caption: 'drawn on the spot', font: 'hand', layout: 'polaroid', border: 'dashed',
    deco: ['doodle', 'star', 'smiley'], decoCount: 26,
  }),
  tpl('magazine-cover', 'Magazine Cover', 'creative', ['#F6E7C8', '#481812', '#C9213A', '#FFFFFF'], {
    title: 'YOUNT', caption: 'cover story: you', border: 'none', deco: [], radius: 0, frameStroke: 6, gap: 10,
  }),
  tpl('polaroid-wall', 'Polaroid Wall', 'creative', ['#B88B5A', '#2B1A0E', '#F6E7C8', '#FFFFFF'], {
    title: 'Polaroid Wall', caption: 'pinned up', font: 'hand', layout: 'polaroid', border: 'none', pattern: 'dots', deco: [],
    tags: ['popular'],
  }),
  tpl('id-photo-fun', 'ID Photo Fun', 'creative', ['#5AA9E6', '#0B2545', '#FFFFFF', '#DDEBF7'], {
    title: 'ID PHOTO', caption: 'name: legend', font: 'body', layout: 'grid', pattern: 'lines', deco: [], radius: 0, gap: 12,
  }),
  tpl('retro-arcade', 'Retro Arcade', 'creative', ['#120A2A', '#7CFFB2', '#FF4FD8', '#241649'], {
    title: 'PLAYER ONE', caption: 'insert coin to smile', font: 'type', layout: 'grid', pattern: 'grid', deco: ['star', 'sparkle'],
    radius: 0, frameStroke: 6, tags: ['popular'],
  }),
]
