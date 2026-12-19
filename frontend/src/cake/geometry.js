// Shared cake geometry, in a 100 x 100 coordinate space.
// The SVG preview and the saved JPEG preview both use these numbers so they match.
export const FLAVOR_COLORS = {
  vanilla: '#F3D79B',
  chocolate: '#7A4A38',
  strawberry: '#F2A0B4',
  red_velvet: '#B23A4C',
};

export const FROSTINGS = [
  { name: 'Strawberry pink', value: '#FFC8DD' },
  { name: 'Vanilla white', value: '#FFF8F0' },
  { name: 'Sky blue', value: '#BDE0FE' },
  { name: 'Mint', value: '#C7EFD3' },
  { name: 'Lemon', value: '#FFEFA6' },
  { name: 'Lavender', value: '#DCCCFF' },
  { name: 'Chocolate', value: '#8A5A44' },
  { name: 'Peach', value: '#FFD1B3' },
];

export const BRUSH_COLORS = ['#D6336C', '#FFFFFF', '#5B3A29', '#F59F00', '#37B24D', '#228BE6', '#7048E8', '#212529'];

// Emoji are drawn at 11% of the stage width times the element's scale.
export const EMOJI_BASE = 0.11;
export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

// Cake outline: outer rim (flavour colour) and the frosted top (inner area).
export const SHAPES = {
  round: { outer: { type: 'circle', r: 40 }, inner: { type: 'circle', r: 36 } },
  square: { outer: { type: 'rect', x: 12, y: 12, size: 76, rx: 10 }, inner: { type: 'rect', x: 16, y: 16, size: 68, rx: 7 } },
};

export function tracePath(ctx, shape, part, k = 1) {
  const g = SHAPES[shape][part];
  ctx.beginPath();
  if (g.type === 'circle') ctx.arc(50 * k, 50 * k, g.r * k, 0, Math.PI * 2);
  else ctx.roundRect(g.x * k, g.y * k, g.size * k, g.size * k, g.rx * k);
}

// CSS clip-path that keeps the drawing canvas inside the frosted top.
export const clipFor = (shape) => (shape === 'round' ? 'circle(36% at 50% 50%)' : 'inset(16% round 7%)');
