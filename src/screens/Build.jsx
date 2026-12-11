import { useState } from 'react';
import { TYPES, TYPE, GRIDS, GRID_KEYS, SITES, SITE_RULE, capOf, toXY } from '../lib/model.js';
import { totalCapacity, fleetCost, expectedTripsPerDay } from '../lib/engine.js';
import { Screen, Icon, pg } from '../components/ui.jsx';
import PhMap from '../components/PhMap.jsx';
import { useT } from '../lib/i18n.js';

const fmt = n => Math.round(n).toLocaleString('en-US');
const marginColor = m => (m < 0 ? '#F5A86E' : m < 0.1 ? '#F5D33D' : '#8CC5F5');
const REGION_TINT = { luzon: ['#2A2410', '#5C4712'], visayas: ['#102338', '#1B4166'], mindanao: ['#1F1838', '#3A2C66'] };

export default function Build({ stage, go, music, setMusic, fleet, setFleet, mode, setMode, region, setRegion }) {
  const tr = useT();
  const [tab, setTab] = useState(0);
  const [sel, setSel] = useState('geo'); // plant type whose sites are highlighted
  const keys = mode === 'all' ? GRID_KEYS : [region];

  const setCount = (type, d) => {
    setSel(type);
    setFleet(f => {
      const n = Math.min(capOf(region, type), Math.max(0, (f[region][type] || 0) + d));
      return { ...f, [region]: { ...f[region], [type]: n } };
    });
  };

  const stat = g => { const cap = totalCapacity(fleet[g]); return { cap, margin: (cap - GRIDS[g].P) / GRIDS[g].P }; };
  const tot = keys.reduce((a, g) => ({ cap: a.cap + totalCapacity(fleet[g]), peak: a.peak + GRIDS[g].P, spent: a.spent + fleetCost(fleet[g]), budget: a.budget + GRIDS[g].budget, trips: a.trips + expectedTripsPerDay(fleet[g]) }), { cap: 0, peak: 0, spent: 0, budget: 0, trips: 0 });
  const margin = (tot.cap - tot.peak) / tot.peak;
  const over = tot.spent > tot.budget;

  // Map: one dot per occupied site (fill sites in order), rings on free sites of the selected type
  const dots = [], rings = [];
  for (const g of keys) for (const t of TYPES) {
    let left = fleet[g][t.k] || 0;
    for (const [lon, lat, slots] of SITES[g][t.k]) {
      const n = Math.min(left, slots); left -= n;
      const [x, y] = toXY(lon, lat);
      if (n > 0) dots.push({ x, y, color: t.color, r: Math.min(12, 5 + 2 * Math.sqrt(n)), opacity: t.k === sel ? 1 : 0.55 });
      if (t.k === sel && n < slots) rings.push({ x, y, color: t.color });
    }
  }
  const regions = Object.fromEntries(GRID_KEYS.map(g => [g, {
    fill: g === region ? REGION_TINT[g][1] : keys.includes(g) ? REGION_TINT[g][0] : '#15261E',
    stroke: g === region ? '#F5B53D' : '#36503F', width: g === region ? 3 : 1,
  }]));
  const st = TYPE[sel];

  return (
    <Screen stage={stage} step={1} go={go} back={() => go('start')} music={music} setMusic={setMusic} tabs={['Map', 'Plants', 'Check']} tab={tab} setTab={setTab}>
      <main className="main" style={stage.phone ? { display: 'flex', flexDirection: 'column', gap: 12 } :
        { display: 'grid', gridTemplateColumns: '440px minmax(0,1fr)', gridTemplateRows: 'auto minmax(0,1fr) auto', gridTemplateAreas: "'title title' 'map plants' 'map sum'", gap: 14 }}>

        <div className={pg(tab, 0)} style={{ gridArea: 'title', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <h1 style={{ fontSize: 26 }}>{tr('Build your power fleet')}</h1>
            <p className="muted lbl" style={{ margin: '2px 0 0', fontSize: 14 }}>{tr('Pick a grid, then add plants. Each type can only go on matching sites. Costs and risks are game values.')}</p>
          </div>
          <div className="seg" role="group" aria-label={tr('Simulation mode')}>
            {[['all', 'Whole PH'], ['single', 'Single grid']].map(([k, l]) => <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{tr(l)}</button>)}
          </div>
        </div>

        <section className={`panel ${pg(tab, 0)}`} style={{ gridArea: 'map', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <PhMap regions={regions} dots={dots} rings={rings} zoom={mode === 'single' ? region : null} label={tr('Map of the Philippines with the plants you have built')} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px 8px', fontSize: 11, color: '#C3D4CA' }}>
            {TYPES.map(t => <span key={t.k} style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: t.color }} />{tr(t.name)}</span>)}
          </div>
          <div className="inset" style={{ padding: '8px 10px', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, background: st.tint, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon d={st.icon} color={st.color} /></span>
            <div style={{ fontSize: 12, lineHeight: 1.4 }}>
              <div><b style={{ fontSize: 13 }}>{tr('{type} sites:', { type: st.name })}</b> <span style={{ color: '#C3D4CA' }}>{tr(SITE_RULE[sel])}</span></div>
              <div className="muted">{tr('Free slots:')} {GRID_KEYS.map(g => `${GRIDS[g].name} ${capOf(g, sel) - (fleet[g][sel] || 0)}`).join(' · ')}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {GRID_KEYS.map(g => { const s = stat(g); return (
              <button key={g} onClick={() => setRegion(g)} aria-pressed={g === region} className="inset" style={{ textAlign: 'left', padding: '8px 10px', minHeight: 44, borderWidth: 2, borderColor: g === region ? '#F5B53D' : '#25392F', background: g === region ? '#2A2410' : '#0E1B15' }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{GRIDS[g].name}</span>
                <span style={{ display: 'block', fontSize: 12, color: marginColor(s.margin) }}>{s.margin >= 0 ? '+' : ''}{tr('{n}% reserve', { n: Math.round(s.margin * 100) })}</span>
              </button>); })}
          </div>
          <p className="muted dk" style={{ margin: 0, fontSize: 11, lineHeight: 1.4 }}>{tr("Within a grid, the exact site doesn't change the results; only how many plants each grid has. Mindoro, Palawan and Masbate are off-grid in real life; here they count as part of the Luzon grid.")}</p>
        </section>

        <section className={`panel ${pg(tab, 1)}`} style={{ gridArea: 'plants', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
            <h2 style={{ fontSize: 19 }}>{tr('Building in {grid}', { grid: GRIDS[region].name })}</h2>
            <span className="muted small">{fmt(stat(region).cap)} / {fmt(GRIDS[region].P)} MW peak</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: stage.phone ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: 10 }}>
            {TYPES.map(t => {
              const cap = capOf(region, t.k), c = fleet[region][t.k] || 0, full = c >= cap;
              return (
                <div key={t.k} className="inset" style={{ padding: stage.phone ? 10 : 12, display: 'flex', flexDirection: 'column', gap: stage.phone ? 6 : 8, borderRadius: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: stage.phone ? 30 : 40, height: stage.phone ? 30 : 40, borderRadius: 11, background: t.tint, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon d={t.icon} size={stage.phone ? 18 : 24} color={t.color} /></span>
                    <div><div style={{ fontWeight: 600 }}>{tr(t.name)}</div><div className="muted dk" style={{ fontSize: 12, lineHeight: 1.35 }}>{tr(t.trait)}</div></div>
                  </div>
                  <div className="dk" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, fontSize: 11, color: '#C3D4CA' }}>
                    {[`${t.unit} MW`, `₱${t.run.toFixed(1)}`, tr('{n}%/day trip', { n: (t.trip * 2400).toFixed(1) }), tr('{n} coins', { n: t.cost })].map(x => <span key={x} style={{ background: '#12221B', borderRadius: 6, padding: '3px 6px' }}>{x}</span>)}
                  </div>
                  <button onClick={() => setSel(t.k)} aria-pressed={t.k === sel} className={`chip-btn ${t.k === sel ? 'on' : ''}`} style={{ minHeight: stage.phone ? 26 : 30, fontSize: 12, textAlign: 'left', whiteSpace: 'nowrap' }}>
                    {cap === 0 ? tr('No sites here') : tr('{n}/{cap} sites free', { n: cap - c, cap })}
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #25392F', paddingTop: 8 }}>
                    <button className="icon-btn" style={{ width: 40, minWidth: 40, height: 40, padding: 0, fontSize: 20 }} onClick={() => setCount(t.k, -1)} aria-label={tr('Remove one {type} unit', { type: t.name })}>−</button>
                    <span style={{ fontSize: 20, fontWeight: 700 }}>{c}</span>
                    <button className="icon-btn" disabled={full} style={{ width: 40, minWidth: 40, height: 40, padding: 0, fontSize: 20, borderColor: full ? '#36503F' : '#F5B53D', background: full ? '#12221B' : '#2A2410', color: full ? '#5B6E63' : '#F5B53D' }} onClick={() => setCount(t.k, 1)} aria-label={tr('Add one {type} unit', { type: t.name })}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`panel ${pg(tab, 2)}`} style={{ gridArea: 'sum', display: 'flex', flexWrap: 'wrap', gap: '14px 20px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 250px' }}>
            <div className="label">{tr('{place} CAPACITY / PEAK', { place: mode === 'all' ? 'PHILIPPINES' : GRIDS[region].name.toUpperCase() })}</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, whiteSpace: 'nowrap' }}><span style={{ color: '#5AA9F0' }}>{fmt(tot.cap)} MW</span> <span className="muted">/</span> <span style={{ color: '#F5B53D' }}>{fmt(tot.peak)} MW</span></div>
            <div style={{ fontSize: 12, color: marginColor(margin) }}>{margin >= 0 ? '+' : ''}{tr('{n}% reserve margin', { n: Math.round(margin * 100) })}</div>
          </div>
          <div style={{ flex: '1 1 180px' }}>
            <div className="label" style={{ display: 'flex', justifyContent: 'space-between' }}><span>{tr('BUDGET')}</span><span style={{ color: over ? '#F08A3C' : '#5AA9F0', whiteSpace: 'nowrap' }}>{fmt(tot.spent)} / {tr('{n} coins', { n: fmt(tot.budget) })}</span></div>
            <div style={{ height: 10, background: '#0E1B15', borderRadius: 5, overflow: 'hidden', marginTop: 8 }}><div style={{ height: '100%', width: `${Math.min(100, tot.spent / tot.budget * 100)}%`, background: over ? '#F08A3C' : '#5AA9F0' }} /></div>
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <div className="label">{tr('EXPECTED TRIPS')}</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{tot.trips.toFixed(2)} <span className="muted" style={{ fontSize: 13, fontWeight: 400 }}>{tr('/day')}</span></div>
          </div>
          <button className="primary" style={{ flex: '1 1 200px' }} disabled={over} onClick={() => go('predict')}>{tr(over ? 'Over budget' : 'Next: predictions →')}</button>
        </section>
      </main>
    </Screen>
  );
}
