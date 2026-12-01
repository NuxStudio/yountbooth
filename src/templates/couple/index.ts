import { tpl } from '../helper.ts'

export const couple = [
  tpl('love-letter', 'Love Letter', 'couple', ['#F6E7C8', '#481812', '#C9213A', '#FFF8E8'], {
    title: 'Love Letter', caption: 'to you, with love', font: 'script', border: 'double', pattern: 'lines', deco: ['heart'],
    titlePos: 'bottom', tags: ['featured', 'popular'],
  }),
  tpl('two-hearts', 'Two Hearts', 'couple', ['#E8B9BE', '#350F0C', '#C9213A', '#F6E7C8'], {
    title: 'Two Hearts', caption: 'two frames, one heart', layout: 'grid', deco: ['heart'], tags: ['featured'],
  }),
  tpl('our-little-date', 'Our Little Date', 'couple', ['#FFF3E0', '#5A3A2A', '#E07A5F', '#FFFFFF'], {
    title: 'Our Little Date', caption: 'date night, again', font: 'hand', layout: 'polaroid', border: 'dashed',
    pattern: 'checker', deco: ['star', 'heart'],
  }),
  tpl('valentine-memories', 'Valentine Memories', 'couple', ['#7A1020', '#FFE4E8', '#FF8FA3', '#F6E7C8'], {
    title: 'Valentine Memories', caption: 'be mine, always', border: 'scallop', pattern: 'dots', deco: ['heart', 'sparkle'],
    tags: ['new'],
  }),
  tpl('forever-us', 'Forever Us', 'couple', ['#2B1B17', '#F6E7C8', '#D4A373', '#3D2A24'], {
    title: 'Forever Us', caption: 'and then there was us', font: 'script', border: 'double', deco: ['sparkle', 'star'],
    titlePos: 'bottom', tags: ['popular'],
  }),
  tpl('pink-romance', 'Pink Romance', 'couple', ['#F7C6D0', '#6A1B3A', '#FFFFFF', '#FFE8EE'], {
    title: 'Pink Romance', caption: 'blushing in pink', font: 'script', layout: 'polaroid', pattern: 'dots',
    deco: ['flower', 'heart'], radius: 12,
  }),
  tpl('distance-means-nothing', 'Distance Means Nothing', 'couple', ['#1B2A41', '#F6E7C8', '#E8B9BE', '#324A5F'], {
    title: 'Distance Means Nothing', caption: 'miles apart, never apart', layout: 'grid', border: 'dotted', pattern: 'grid',
    deco: ['star', 'sparkle'], tags: ['popular', 'new'],
  }),
  tpl('together-forever', 'Together Forever', 'couple', ['#F6E7C8', '#481812', '#E8B9BE', '#FFFFFF'], {
    title: 'Together Forever', caption: 'you and me, always', border: 'scallop', deco: ['heart', 'leaf'], radius: 10,
  }),
]
