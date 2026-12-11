import { PRICE_CAP } from '../lib/model.js';
import { useT } from '../lib/i18n.js';

// Rolling line chart of supply and demand (last N hours)
export function SupplyDemandChart({ supply, demand }) {
  const tr = useT();
  const all = supply.concat(demand);
  if (!all.length) return null;
  const hi = Math.max(...all) * 1.04, lo = Math.min(...all) * 0.92;
  const n = Math.max(supply.length, 2);
  const X = i => 20 + i * (560 / (n - 1)), Y = v => 170 - ((v - lo) / (hi - lo)) * 150;
  const pts = a => a.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox="0 0 600 190" preserveAspectRatio="none" style={{ width: '100%', flex: 1, minHeight: 140, height: 0, display: 'block' }} role="img" aria-label={tr('Supply and demand over the last 24 hours')}>
      {[20, 95, 170].map(y => <line key={y} x1="20" x2="580" y1={y} y2={y} stroke={y === 170 ? '#36503F' : '#25392F'} vectorEffect="non-scaling-stroke" />)}
      <polyline points={pts(supply)} fill="none" stroke="#5AA9F0" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <polyline points={pts(demand)} fill="none" stroke="#F5B53D" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

// Step chart of price per grid (last N hours)
export function PriceChart({ series }) {
  const tr = useT();
  const n = Math.max(...series.map(s => s.values.length), 1);
  const X = i => 70 + i * (520 / n), Y = p => 220 - (p / PRICE_CAP) * 180;
  const step = vals => vals.flatMap((p, i) => [`${X(i).toFixed(1)},${Y(p).toFixed(1)}`, `${X(i + 1).toFixed(1)},${Y(p).toFixed(1)}`]).join(' ');
  return (
    <svg viewBox="0 0 600 240" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={tr('Price per grid over the last 24 hours')}>
      {[[220, '₱0'], [164, '₱10'], [108, '₱20']].map(([y, t]) => (
        <g key={t}><line x1="70" x2="590" y1={y} y2={y} stroke="#25392F" /><text x="0" y={y + 7} fill="#9DB3A6" fontSize="22">{t}</text></g>
      ))}
      <line x1="70" x2="590" y1="40" y2="40" stroke="#F08A3C" strokeDasharray="6 5" opacity=".7" />
      <text x="0" y="47" fill="#F5A86E" fontSize="22">{tr('cap')}</text>
      {series.map(s => <polyline key={s.name} points={step(s.values)} fill="none" stroke={s.color} strokeWidth="4" strokeLinejoin="round" />)}
    </svg>
  );
}

// Simple vertical bars for a probability distribution
export function Bars({ values, colors, height = 40, highlight = -1, titles = [] }) {
  const mx = Math.max(...values, 1e-9);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height }}>
      {values.map((v, i) => (
        <div key={i} title={titles[i]} style={{ flex: 1, height: `${(v / mx) * 100}%`, minHeight: v > 0 ? 2 : 0, background: colors[i], borderRadius: '3px 3px 0 0', outline: i === highlight ? '2px solid #F5B53D' : 'none', outlineOffset: 2 }} />
      ))}
    </div>
  );
}
