import { FLAVOR_COLORS, SHAPES } from './geometry';

// The plate and the cake seen from above. Pure SVG, sized by its parent.
export default function CakeBase({ shape = 'round', flavor = 'vanilla', frosting = '#FFC8DD' }) {
  const g = SHAPES[shape];
  const draw = (part, fill) =>
    g[part].type === 'circle'
      ? <circle cx="50" cy="50" r={g[part].r} fill={fill} />
      : <rect x={g[part].x} y={g[part].y} width={g[part].size} height={g[part].size} rx={g[part].rx} fill={fill} />;
  return (
    <svg className="cake-base" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="52" r="48" fill="rgba(120,60,80,.14)" />
      <circle cx="50" cy="50" r="48" fill="#fff" />
      <circle cx="50" cy="50" r="44.5" fill="none" stroke="#F6DCE5" strokeWidth=".8" />
      {draw('outer', FLAVOR_COLORS[flavor])}
      {draw('inner', frosting)}
      <ellipse cx="38" cy="33" rx="16" ry="7" fill="#fff" opacity=".22" transform="rotate(-25 38 33)" />
    </svg>
  );
}
