import { useState } from 'react';
import { PRICE_CAP } from '../lib/model.js';
import { useT } from '../lib/i18n.js';

// Round axis values that cover lo..hi in about four steps, e.g. 1,500 / 2,000 / 2,500
function niceTicks(lo, hi) {
  const raw = Math.max(hi - lo, 1) / 4, pow = 10 ** Math.floor(Math.log10(raw));
  const size = [1, 2, 2.5, 5, 10].find(m => m * pow >= raw) * pow;
  const from = Math.floor(lo / size), to = Math.max(Math.ceil(hi / size), from + 1);
  return Array.from({ length: to - from + 1 }, (_, i) => (from + i) * size);
}

const HOURS = 24;   // width of the chart: the line grows to the right on day 1, then scrolls
const clock = t => `${String(t % 24).padStart(2, '0')}:00`;
const mw = v => Math.round(v).toLocaleString('en-US');
const Key = ({ color }) => <span style={{ width: 14, height: 3, borderRadius: 2, background: color, flex: 'none' }} />;

// Line chart of supply and demand. Both lists end at the same hour; start = hours since the week began at the first point.
// Text and dots are HTML on top of the SVG, because the SVG stretches to fill the panel and would distort them.
export function SupplyDemandChart({ supply, demand, start, supplyName = 'Supply' }) {
  const tr = useT();
  const [hover, setHover] = useState(null);
  if (!supply.length) return null;
  const series = [{ name: supplyName, short: 'Supply', color: '#5AA9F0', values: supply }, { name: 'Demand', short: 'Demand', color: '#F5B53D', values: demand }];
  const all = supply.concat(demand), ticks = niceTicks(Math.min(...all), Math.max(...all));
  const lo = ticks[0], hi = ticks[ticks.length - 1], last = supply.length - 1;
  const X = i => (i / (HOURS - 1)) * 100, Y = v => 100 - ((v - lo) / (hi - lo)) * 100;   // % of the plot
  const hours = Array.from({ length: HOURS }, (_, i) => i).filter(i => (start + i) % 4 === 0);
  const at = hover == null ? last : Math.min(hover, last);
  const move = e => { const b = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.round((e.clientX - b.left) / b.width * (HOURS - 1)))); };
  const text = { position: 'absolute', fontSize: 11, lineHeight: '14px', whiteSpace: 'nowrap' };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '4px 14px', fontSize: 12 }}>
        <span className="muted">{tr('Power (MW)')}</span>
        <span style={{ display: 'flex', gap: 14, color: '#C3D4CA' }}>{series.map(s => <span key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Key color={s.color} />{tr(s.name)}</span>)}</span>
      </div>
      <div style={{ flex: 1, minHeight: 100, position: 'relative', margin: '0 16px 0 50px', touchAction: 'pan-y' }} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}
        role="img" aria-label={`${tr('Supply and demand over the last 24 hours')}. ${series.map(s => `${tr(s.name)} ${mw(s.values[last])} MW`).join(', ')}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }} aria-hidden="true">
          {hours.map(i => <line key={start + i} x1={X(i)} x2={X(i)} y1="0" y2="100" stroke={(start + i) % 24 ? '#1B2E24' : '#36503F'} vectorEffect="non-scaling-stroke" />)}
          {ticks.map((v, i) => <line key={v} x1="0" x2="100" y1={Y(v)} y2={Y(v)} stroke={i ? '#25392F' : '#5B6E63'} vectorEffect="non-scaling-stroke" />)}
          {hover != null && <line x1={X(at)} x2={X(at)} y1="0" y2="100" stroke="#9DB3A6" vectorEffect="non-scaling-stroke" />}
          {series.map(s => <polyline key={s.name} points={s.values.map((v, i) => `${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />)}
        </svg>
        {ticks.map(v => <span key={v} className="muted" style={{ ...text, right: '100%', marginRight: 8, top: `${Y(v)}%`, transform: 'translateY(-50%)' }}>{mw(v)}</span>)}
        {hours.map(i => <span key={start + i} className="muted" style={{ ...text, top: '100%', marginTop: 6, left: `${X(i)}%`, transform: 'translateX(-50%)', ...((start + i) % 24 ? {} : { color: '#EAF2EC', fontWeight: 600 }) }}>{(start + i) % 24 ? clock(start + i) : tr('Day {d}', { d: (start + i) / 24 + 1 })}</span>)}
        {series.map(s => <span key={s.name} style={{ position: 'absolute', left: `${X(at)}%`, top: `${Y(s.values[at])}%`, width: 12, height: 12, margin: '-6px 0 0 -6px', borderRadius: '50%', background: s.color, border: '2px solid #12221B' }} />)}
        {hover != null && (
          <div style={{ position: 'absolute', zIndex: 1, top: 0, [X(at) > 50 ? 'right' : 'left']: `calc(${X(at) > 50 ? 100 - X(at) : X(at)}% + 12px)`, pointerEvents: 'none', whiteSpace: 'nowrap', background: '#1B2E24', border: '1px solid #36503F', borderRadius: 10, padding: '8px 10px', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span className="muted">{tr('Day {d}', { d: Math.floor((start + at) / 24) + 1 })} · {clock(start + at)}</span>
            {series.map(s => <span key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Key color={s.color} /><b>{mw(s.values[at])} MW</b><span className="muted">{tr(s.short)}</span></span>)}
          </div>
        )}
      </div>
      <div className="muted" style={{ textAlign: 'center', fontSize: 12, margin: '14px 16px 0 50px' }}>{tr('Hour of the day')}</div>
    </div>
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

// Axis frame for the small bar charts: y range at the left, one label under each bar, axis titles.
// The tick row uses the same 4px gap as the bars so each label sits under its bar.
export function Axes({ children, ticks = [], xTitle, yTitle, yTop, yBottom = '0' }) {
  const label = { fontSize: 9, lineHeight: 1, color: '#9DB3A6' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {yTitle && <span style={{ ...label, fontSize: 10 }}>↑ {yTitle}</span>}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 4 }}>
        <div style={{ ...label, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'right' }}><span>{yTop}</span><span>{yBottom}</span></div>
        <div style={{ borderLeft: '1px solid #3A5446', borderBottom: '1px solid #3A5446', padding: '2px 0 0 3px' }}>{children}</div>
        <span />
        <div style={{ display: 'flex', gap: 4, paddingLeft: 4 }}>{ticks.map((t, i) => <span key={i} style={{ ...label, flex: 1, minWidth: 0, textAlign: 'center', paddingTop: 2 }}>{t}</span>)}</div>
      </div>
      {xTitle && <span style={{ ...label, fontSize: 10, textAlign: 'center' }}>{xTitle} →</span>}
    </div>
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
