import { tpl } from '../helper.ts'

export const vintage = [
  tpl('vintage-film', 'Vintage Film', 'vintage', ['#1A1512', '#F2DFB5', '#C9A66B', '#2C241E'], {
    title: 'VINTAGE FILM', caption: 'roll of 24 exposures', font: 'type', border: 'film', deco: [], titlePos: 'bottom',
    margin: 46, radius: 2, tags: ['featured'],
  }),
  tpl('old-cinema', 'Old Cinema', 'vintage', ['#350F0C', '#F6E7C8', '#C9213A', '#481812'], {
    title: 'OLD CINEMA', caption: 'now showing', pattern: 'stripes', deco: ['star'], decoCount: 14, tags: ['popular'],
  }),
  tpl('retro-newspaper', 'Retro Newspaper', 'vintage', ['#EDE4CF', '#2B2B2B', '#8B0000', '#D8CFB8'], {
    title: 'THE DAILY MOMENT', caption: 'extra! smile caught on film', font: 'type', layout: 'grid', border: 'double',
    pattern: 'lines', deco: [], radius: 0,
  }),
  tpl('classic-memories', 'Classic Memories', 'vintage', ['#F2E8D5', '#3B2A1E', '#9C6B3F', '#FFFFFF'], {
    title: 'Classic Memories', caption: 'the good old days', layout: 'polaroid', deco: ['leaf'], decoCount: 10,
  }),
  tpl('brownie-camera', 'Brownie Camera', 'vintage', ['#C8A27A', '#2E1B0E', '#6B4226', '#EBD9BD'], {
    title: 'BROWNIE CAMERA', caption: 'est. long ago', font: 'type', border: 'dashed', pattern: 'dots', deco: [],
    titlePos: 'bottom', radius: 0,
  }),
  tpl('old-money', 'Old Money', 'vintage', ['#0F3B2E', '#F6E7C8', '#D4AF37', '#1B5240'], {
    title: 'Old Money', caption: 'quiet luxury', border: 'double', deco: ['leaf'], decoCount: 12, radius: 2,
  }),
  tpl('analog-diary', 'Analog Diary', 'vintage', ['#E8DCC4', '#4A3B2A', '#B5651D', '#FFF9EC'], {
    title: 'Analog Diary', caption: 'page one, developed by hand', font: 'hand', layout: 'polaroid', border: 'dotted',
    pattern: 'grid', deco: ['doodle'], decoCount: 12,
  }),
]
