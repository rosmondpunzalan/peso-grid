import map from '../data/ph-map.json';
import { GRID_KEYS } from '../lib/model.js';

const PAD = 30;
const BBOX = Object.fromEntries(GRID_KEYS.map(g => {
  const n = map.paths[g].match(/-?\d+(\.\d+)?/g).map(Number);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  return [g, [x0 - PAD, y0 - PAD, x1 - x0 + 2 * PAD, y1 - y0 + 2 * PAD]];
}));

// HVDC links drawn from source to destination so the dash animation shows the direction
const LINK_PATHS = { lv: ['M405.6 543.3L331.8 403.7', 'M331.8 403.7L405.6 543.3'], vm: ['M344 668Q366 648 340 627', 'M340 627Q366 648 344 668'] };

/**
 * regions: {luzon: {fill, stroke, width}, ...}
 * dots: [{x, y, r, color, opacity, ring}]  (x, y in map units from toXY)
 * rings: [{x, y, color}] free sites to highlight
 * flows: {lv, vm} MW, positive = towards Luzon / towards Visayas; omit to draw quiet dashed links
 * zoom: grid key to zoom into (hides the HVDC links, since that grid runs alone), or null for the whole country
 */
export default function PhMap({ regions, dots = [], rings = [], flows, zoom = null, label }) {
  const vb = zoom ? BBOX[zoom] : [0, 0, map.width, map.height];
  const k = Math.min(1, Math.max(0.55, (vb[2] / map.width) * 1.4));
  return (
    <svg viewBox={vb.join(' ')} style={{ width: '100%', flex: 1, minHeight: 0, height: 0, display: 'block' }} role="img" aria-label={label}>
      {GRID_KEYS.map(g => (
        <path key={g} d={map.paths[g]} fill={regions[g].fill} stroke={regions[g].stroke} strokeWidth={regions[g].width ?? 1.4} />
      ))}
      {!zoom && ['lv', 'vm'].map(l => {
        const f = flows ? flows[l] : 0;
        const live = flows && Math.abs(f) >= 1;
        return (
          <path key={l} className={live ? 'flow' : ''} d={LINK_PATHS[l][f >= 0 ? 0 : 1]} fill="none"
            stroke={live ? '#FFD27A' : '#9DB3A6'} strokeWidth={live ? 4 : 2} strokeDasharray={live ? '10 6' : '6 5'} strokeLinecap="round" opacity={flows && !live ? 0.3 : 1} />
        );
      })}
      {rings.map((r, i) => (
        <circle key={`r${i}`} cx={r.x} cy={r.y} r={18 * k} fill={r.color} fillOpacity={0.18} stroke={r.color} strokeWidth={2.5 * k} strokeDasharray="4 3" />
      ))}
      {dots.map((d, i) => (
        <g key={`d${i}`} opacity={d.opacity ?? 1}>
          {d.ring && <circle cx={d.x} cy={d.y} r={14 * k} fill="none" stroke="#F08A3C" strokeWidth={3 * k} strokeDasharray="4 3" />}
          <circle cx={d.x} cy={d.y} r={(d.r ?? 8) * k} fill={d.color} stroke="#0B1712" strokeWidth={2 * k} />
        </g>
      ))}
    </svg>
  );
}
