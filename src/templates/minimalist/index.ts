import { tpl } from '../helper.ts'

export const minimalist = [
  tpl('clean-white', 'Clean White', 'minimal', ['#FFFFFF', '#222222', '#999999', '#EEEEEE'], {
    title: 'clean white', font: 'body', border: 'none', deco: [], radius: 0, frameStroke: 0, gap: 14,
  }),
  tpl('simple-black', 'Simple Black', 'minimal', ['#111111', '#F5F5F5', '#888888', '#222222'], {
    title: 'simple black', caption: 'less, but better', font: 'body', deco: [], radius: 0, frameStroke: 2,
  }),
  tpl('beige-memories', 'Beige Memories', 'minimal', ['#DCC9A8', '#481812', '#F6E7C8', '#F6E7C8'], {
    title: 'Beige Memories', caption: 'quiet moments', layout: 'polaroid', border: 'none', deco: [], radius: 4, frameStroke: 0,
  }),
  tpl('minimal-grid', 'Minimal Grid', 'minimal', ['#F4F4F0', '#1E1E1E', '#C9213A', '#E5E5E0'], {
    title: 'minimal grid', font: 'body', layout: 'grid', pattern: 'grid', deco: [], radius: 0, frameStroke: 2,
  }),
  tpl('soft-paper', 'Soft Paper', 'minimal', ['#F3ECE0', '#5C4B3B', '#C7B299', '#FFFFFF'], {
    title: 'Soft Paper', caption: 'written on a good day', font: 'script', border: 'dotted', pattern: 'lines', deco: [],
    radius: 3, frameStroke: 2,
  }),
  tpl('monochrome', 'Monochrome', 'minimal', ['#CFCFCF', '#111111', '#555555', '#999999'], {
    title: 'MONOCHROME', caption: 'in black and white', border: 'double', pattern: 'stripes', deco: [], radius: 0,
  }),
]
