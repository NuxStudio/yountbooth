import { tpl } from '../helper.ts'

export const korean = [
  tpl('seoul-diary', 'Seoul Diary', 'korean', ['#F6E7C8', '#481812', '#D98E96', '#FFF8E8'], {
    title: 'Seoul Diary', caption: 'dear diary, today was lovely', font: 'script', border: 'double', pattern: 'lines',
    deco: ['star', 'sparkle'], tags: ['featured', 'popular'],
  }),
  tpl('pink-blossom', 'Pink Blossom', 'korean', ['#F9DDE1', '#5A2330', '#E58FA0', '#FFF3F4'], {
    title: 'Pink Blossom', caption: 'spring in my pocket', font: 'script', border: 'scallop', deco: ['flower'],
    radius: 18, decoCount: 22, tags: ['popular'],
  }),
  tpl('cherry-crush', 'Cherry Crush', 'korean', ['#C9213A', '#FFF1E6', '#F6E7C8', '#E8B9BE'], {
    title: 'Cherry Crush', caption: 'sweet and a little sour', layout: 'grid', pattern: 'dots', deco: ['heart'],
    tags: ['featured'],
  }),
  tpl('kdrama-memories', 'K-Drama Memories', 'korean', ['#1F1A2E', '#F6E7C8', '#E8B9BE', '#3A3350'], {
    title: 'K-Drama Memories', caption: 'episode one: us', border: 'film', deco: [], titlePos: 'bottom', margin: 46,
    tags: ['new'],
  }),
  tpl('seoul-night', 'Seoul Night', 'korean', ['#101028', '#FFE9B0', '#8FA8FF', '#24244A'], {
    title: 'Seoul Night', caption: 'city lights, soft hearts', font: 'body', border: 'dotted', pattern: 'dots',
    deco: ['star', 'sparkle'], radius: 30, decoCount: 24, tags: ['popular'],
  }),
  tpl('soft-korean-film', 'Soft Korean Film', 'korean', ['#EFE6D8', '#4A3F35', '#B9A58A', '#DCCFBE'], {
    title: 'Soft Film', caption: 'shot on a quiet afternoon', font: 'script', layout: 'polaroid', border: 'none',
    deco: ['leaf'], decoCount: 10,
  }),
]
