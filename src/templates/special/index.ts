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
  tpl('postal-romance', 'Postal Romance', 'special', ['#F2E7CF', '#244E78', '#C3424F', '#D8C7A3'], {
    title: 'LOVE LETTER', caption: 'sealed with a kiss', font: 'impact', layout: 'strip', border: 'dashed', pattern: 'lines',
    deco: ['heart', 'sparkle', 'doodle'], decoCount: 24, radius: 2, tags: ['featured', 'new'],
  }),
  tpl('valentine-darkroom', 'Valentine Darkroom', 'special', ['#28131A', '#F7E8D8', '#C41E3A', '#511826'], {
    title: 'YOU & ME', caption: 'favorite moments', font: 'script', layout: 'strip', border: 'double', pattern: 'lines',
    deco: ['heart', 'flower', 'star'], decoCount: 26, radius: 10, titlePos: 'bottom', tags: ['featured'],
  }),
  tpl('camera-love', 'Camera Love', 'special', ['#FAF4E8', '#262126', '#B52135', '#E3D2B8'], {
    title: 'FAVORITE PERSON', caption: 'caught in love', font: 'hand', layout: 'strip', border: 'solid', pattern: 'dots',
    deco: ['heart', 'smiley', 'sparkle'], decoCount: 20, radius: 12, tags: ['featured', 'popular'],
  }),
  tpl('airmail-night', 'Airmail Night', 'special', ['#EDE3C8', '#1E4E7A', '#B52B3C', '#C8B88F'], {
    title: 'AIR MAIL', caption: 'sent with love', font: 'impact', layout: 'strip', border: 'double', pattern: 'stripes',
    deco: ['star', 'doodle', 'heart'], decoCount: 18, radius: 3, tags: ['new'],
  }),
  tpl('crimson-journal', 'Crimson Journal', 'special', ['#4A1018', '#FFF1DC', '#D9A9A2', '#21070A'], {
    title: 'MY LITTLE STORY', caption: 'written in red', font: 'script', layout: 'grid', border: 'scallop', pattern: 'lines',
    deco: ['heart', 'flower', 'leaf'], decoCount: 22, radius: 14, tags: ['popular'],
  }),
  tpl('cherish-film', 'Cherish Film', 'special', ['#ECE7DC', '#7B1E2B', '#D33F55', '#BFC0BB'], {
    title: 'CHERISH', caption: 'the little things', font: 'type', layout: 'strip', border: 'film', pattern: 'checker',
    deco: ['heart', 'sparkle', 'flower'], decoCount: 16, radius: 6, tags: ['new'],
  }),
  tpl('lucky-postcard', 'Lucky Postcard', 'special', ['#EADCB7', '#315D78', '#C83B48', '#C8BA91'], {
    title: 'LUCKY IN LOVE', caption: 'postmarked just for you', font: 'impact', border: 'dashed', pattern: 'lines', deco: ['heart', 'star', 'doodle'], decoCount: 28, radius: 2, tags: ['featured', 'new'],
  }),
  tpl('red-cinema', 'Red Cinema', 'special', ['#120B0D', '#F7E7DA', '#C51D33', '#291016'], {
    title: 'LOVE ON FILM', caption: 'our feature presentation', font: 'type', layout: 'strip', border: 'film', pattern: 'none', deco: ['star', 'heart', 'sparkle'], decoCount: 18, radius: 0, titlePos: 'bottom', tags: ['featured'],
  }),
  tpl('bouquet-note', 'Bouquet Note', 'special', ['#F7EDE1', '#9A2838', '#DDA6A7', '#D8C2A8'], {
    title: 'DEARLY LOVED', caption: 'flowers from the heart', font: 'script', layout: 'grid', border: 'scallop', pattern: 'dots', deco: ['flower', 'heart', 'leaf'], decoCount: 24, radius: 18, tags: ['new'],
  }),
  tpl('passport-pics', 'Passport Pictures', 'special', ['#E8EDF0', '#1D2C3A', '#E13C4D', '#C4CDD3'], {
    title: 'PASS / PIC', caption: 'memory document', font: 'impact', layout: 'strip', border: 'solid', pattern: 'grid', deco: ['star', 'doodle'], decoCount: 14, radius: 1, tags: ['popular'],
  }),
  tpl('modern-cream', 'Modern Cream', 'special', ['#FFFDF7', '#26221F', '#C89B73', '#EDE5D7'], {
    title: 'TODAY', caption: 'a little moment', font: 'display', layout: 'strip', border: 'none', pattern: 'none', deco: [], decoCount: 0, radius: 18, tags: ['featured', 'new'],
  }),
  tpl('soft-sand', 'Soft Sand', 'special', ['#F2E8DC', '#3D342C', '#A8785A', '#DDD0BF'], {
    title: 'THE GOOD DAYS', caption: 'soft smiles, warm hearts', font: 'script', layout: 'grid', border: 'none', pattern: 'none', deco: ['flower'], decoCount: 5, radius: 22, tags: ['popular'],
  }),
  tpl('midnight-silk', 'Midnight Silk', 'special', ['#17181D', '#F3EEE6', '#AEB4C5', '#30323A'], {
    title: 'NIGHT OUT', caption: 'just us', font: 'impact', layout: 'strip', border: 'none', pattern: 'none', deco: ['sparkle'], decoCount: 8, radius: 12, tags: ['featured'],
  }),
  tpl('blush-editorial', 'Blush Editorial', 'special', ['#F8E7E6', '#6F3D43', '#C98B91', '#E7CBC9'], {
    title: 'IN THE MOOD', caption: 'this is us', font: 'display', layout: 'strip', border: 'none', pattern: 'none', deco: ['heart'], decoCount: 6, radius: 24, tags: ['new'],
  }),
  tpl('sage-portrait', 'Sage Portrait', 'special', ['#EEF1EA', '#31463A', '#9CAA91', '#D7DDD2'], {
    title: 'SLOW DAYS', caption: 'little portraits', font: 'hand', layout: 'polaroid', border: 'none', pattern: 'none', deco: ['leaf'], decoCount: 7, radius: 16, tags: ['popular'],
  }),
  tpl('pearl-rose', 'Pearl & Rose', 'special', ['#FAF7F4', '#784A55', '#D6A4AD', '#E6DEDA'], {
    title: 'YOU + ME', caption: 'beautifully ordinary', font: 'script', layout: 'grid', border: 'none', pattern: 'none', deco: ['flower', 'heart'], decoCount: 8, radius: 20, tags: ['featured', 'popular'],
  }),
  tpl('cloud-blue', 'Cloud Blue', 'special', ['#EDF4F7', '#344C58', '#91AEBB', '#D6E2E7'], {
    title: 'BLUE HOUR', caption: 'keep this feeling', font: 'body', layout: 'strip', border: 'none', pattern: 'none', deco: ['cloud', 'sparkle'], decoCount: 10, radius: 18, tags: ['new'],
  }),
  tpl('afterglow', 'Afterglow', 'special', ['#2B1F24', '#FFF1EA', '#EBC3B6', '#554148'], {
    title: 'AFTERGLOW', caption: 'one more photo', font: 'display', layout: 'strip', border: 'none', pattern: 'none', deco: ['star'], decoCount: 5, radius: 14, tags: ['featured'],
  }),
]
