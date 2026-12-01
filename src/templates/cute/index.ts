import { tpl } from '../helper.ts'

export const cute = [
  tpl('bunny-friends', 'Bunny Friends', 'cute', ['#FDE6EC', '#6B3340', '#F2A6B6', '#FFF6F8'], {
    title: 'Bunny Friends', caption: 'hop hop, smile!', font: 'hand', border: 'scallop', deco: ['bunny', 'heart'], radius: 22,
    decoCount: 20,
  }),
  tpl('little-bear', 'Little Bear', 'cute', ['#E9CFAE', '#4A2C1A', '#A9744C', '#F6E7C8'], {
    title: 'Little Bear', caption: 'bear hugs only', font: 'hand', layout: 'grid', border: 'dashed', deco: ['bear', 'heart'],
    radius: 20,
  }),
  tpl('strawberry-milk', 'Strawberry Milk', 'cute', ['#FFE3E8', '#A3243F', '#F0768F', '#FFFFFF'], {
    title: 'Strawberry Milk', caption: 'sip, smile, repeat', layout: 'polaroid', pattern: 'dots', deco: ['heart', 'sparkle'],
  }),
  tpl('peachy-mood', 'Peachy Mood', 'cute', ['#FFD9C2', '#7A3A28', '#FF9E80', '#FFF1E8'], {
    title: 'Peachy Mood', caption: 'feeling peachy today', font: 'script', border: 'dotted', pattern: 'stripes',
    deco: ['flower'], titlePos: 'bottom', radius: 16,
  }),
  tpl('cloud-nine', 'Cloud Nine', 'cute', ['#CFE6F5', '#2F4F75', '#FFFFFF', '#EAF5FC'], {
    title: 'Cloud Nine', caption: 'head in the clouds', font: 'body', layout: 'grid', border: 'scallop', deco: ['cloud', 'star'],
    radius: 24,
  }),
  tpl('sweet-candy', 'Sweet Candy', 'cute', ['#F9C9E2', '#5B1E4A', '#7B5CD6', '#FFE9F4'], {
    title: 'Sweet Candy', caption: 'so sweet it hurts', font: 'hand', border: 'dashed', pattern: 'stripes', deco: ['candy', 'heart'],
    radius: 14,
  }),
  tpl('pastel-dreams', 'Pastel Dreams', 'cute', ['#E7DDF7', '#4B3F72', '#8FD1BC', '#F7F2FF'], {
    title: 'Pastel Dreams', caption: 'soft colours, softer days', font: 'script', layout: 'polaroid', border: 'double',
    deco: ['cloud', 'star', 'sparkle'],
  }),
  tpl('ribbon-party', 'Ribbon Party', 'cute', ['#FFE9EF', '#8C1D3A', '#E8708A', '#FFFFFF'], {
    title: 'Ribbon Party', caption: 'tie it with a bow', layout: 'grid', pattern: 'dots', deco: ['bow'], radius: 14,
  }),
]
