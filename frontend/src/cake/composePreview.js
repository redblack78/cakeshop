import { EMOJI_BASE, EMOJI_FONT, FLAVOR_COLORS, tracePath } from './geometry';

// Renders the whole cake (base + drawing + decorations) to a JPEG data URL.
// It is saved with the design and used as the picture in the cart and in order history.
export function composePreview({ shape, flavor, frosting, placed, drawing, pixels = 420 }) {
  const c = document.createElement('canvas');
  c.width = c.height = pixels;
  const ctx = c.getContext('2d');
  const k = pixels / 100;

  ctx.fillStyle = '#FFEFF4';
  ctx.fillRect(0, 0, pixels, pixels);

  ctx.beginPath(); ctx.arc(50 * k, 50 * k, 48 * k, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(120,60,80,.25)'; ctx.shadowBlur = 3 * k; ctx.shadowOffsetY = k;
  ctx.fill(); ctx.shadowColor = 'transparent';

  tracePath(ctx, shape, 'outer', k); ctx.fillStyle = FLAVOR_COLORS[flavor]; ctx.fill();
  tracePath(ctx, shape, 'inner', k); ctx.fillStyle = frosting; ctx.fill();

  if (drawing) {
    ctx.save();
    tracePath(ctx, shape, 'inner', k); ctx.clip();
    ctx.drawImage(drawing, 0, 0, pixels, pixels);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of placed) {
    ctx.save();
    ctx.translate(p.x * pixels, p.y * pixels);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.font = `${EMOJI_BASE * pixels * p.scale}px ${EMOJI_FONT}`;
    ctx.fillText(p.emoji, 0, 0);
    ctx.restore();
  }
  return c.toDataURL('image/jpeg', 0.85);
}
