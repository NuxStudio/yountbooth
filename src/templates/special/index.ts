import { tpl } from '../helper.ts'

export const special = [
  tpl('birthday-memories', 'Birthday Memories', 'special', ['#FFE8A3', '#5A2D82', '#FF5A8A', '#FFFFFF'], {
    title: 'Happy Birthday', caption: 'another year of you', border: 'scallop', pattern: 'dots', deco: ['star', 'heart', 'sparkle'],
    decoCount: 24, tags: ['featured'],
  }),
  tpl('best-friend-forever', 'Best Friend Forever', 'special', ['#FFD6E0', '#3A2E6B', '#6C63FF', '#FFFFFF'], {
    title: 'Best Friends Forever', caption: 'partners in everything', font: 'hand', layout: 'grid', border: 'dashed',
    deco: ['heart', 'star', 'smiley'],
  }),
  tpl('graduation-day', 'Graduation Day', 'special', ['#1E2A4A', '#F6E7C8', '#D4AF37', '#2F3E66'], {
    title: 'Graduation Day', caption: 'we did it', border: 'double', deco: ['star'], decoCount: 14,
  }),
  tpl('holiday-diary', 'Holiday Diary', 'special', ['#0E4D3A', '#FFF3D6', '#E63946', '#14654C'], {
    title: 'Holiday Diary', caption: 'warm lights, warmer hearts', font: 'script', border: 'scallop', pattern: 'dots',
    deco: ['star', 'sparkle', 'leaf', 'heart'], decoCount: 22,
  }),
  tpl('halloween-night', 'Halloween Night', 'special', ['#1B1028', '#FFB347', '#9B5DE5', '#2D1B45'], {
    title: 'Halloween Night', caption: 'trick or treat, smile!', border: 'dashed', deco: ['star', 'smiley'], titlePos: 'bottom',
    tags: ['new'],
  }),
  tpl('summer-memories', 'Summer Memories', 'special', ['#FFE7A0', '#0B6E8A', '#FF8A5B', '#FFF8DC'], {
    title: 'Summer Memories', caption: 'salty hair, golden hours', font: 'script', layout: 'polaroid', border: 'scallop',
    pattern: 'stripes', deco: ['flower', 'star', 'cloud'],
  }),
]
