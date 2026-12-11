import { useEffect, useRef, useState } from 'react';
import { TYPES, GRIDS, GRID_KEYS, SITES, STATES, EVENTS, QUESTIONS, PRICE_CAP, alertOf, toXY, questionsFor, priceGrid } from '../lib/model.js';
import { createSim, step, distribution, entropy } from '../lib/engine.js';
import { summarize } from '../lib/results.js';
import { Screen, Icon, pg } from '../components/ui.jsx';
import PhMap from '../components/PhMap.jsx';
import { SupplyDemandChart, PriceChart, Bars } from '../components/Charts.jsx';
import { useT } from '../lib/i18n.js';

const WEEK = 24 * 7;
const fmt = n => Math.round(n).toLocaleString('en-US');
const sgn = n => (n > 0.5 ? '+' : n < -0.5 ? '−' : '') + fmt(Math.abs(n));

// Extra bookkeeping on top of the engine, used to score the predictions
function track(sim, extra, ev) {
  const h = (sim.t - 1) % 24;
  for (const k in ev) if (ev[k]) extra.evSeen.add(k);
  const keys = Object.keys(sim.grids), p = sim.grids[priceGrid(keys)].now.price;
  for (const g of keys) if (!extra.firstRed && sim.grids[g].now.rel < 0) extra.firstRed = g;
  extra.topPrice = Math.max(extra.topPrice, p);
  if (h === 19) { extra.setter[p >= PRICE_CAP ? 'cap' : (TYPES.find(t => t.run === p)?.k || '?')] = (extra.setter[p >= PRICE_CAP ? 'cap' : (TYPES.find(t => t.run === p)?.k || '?')] || 0) + 1; }
  if (h === 15) extra.flow15 += Math.sign(Math.round(sim.flow.lv));
}

// Each row's answer `a` is [English text, slots], so it can be shown in any language later (also from a share link)
function score(sim, extra, answers) {
  const done = sim.t >= WEEK;
  const keys = Object.keys(sim.grids), grid = GRIDS[priceGrid(keys)].name;
  const ent = Object.fromEntries(keys.map(g => [g, entropy(distribution(sim.grids[g].counts))]));
  const lowest = keys.reduce((a, g) => (ent[g] < ent[a] ? g : a));
  const setter = Object.entries(extra.setter).sort((a, b) => b[1] - a[1])[0]?.[0];
  const priceBand = p => (p < 8 ? 0 : p < 14 ? 1 : p < PRICE_CAP ? 2 : 3);
  const truth = [
    extra.firstRed ? GRID_KEYS.indexOf(extra.firstRed) : (done ? 3 : null),
    done ? priceBand(extra.topPrice) : null,
    done ? { coal: 0, gas: 1, geo: 2, diesel: 3 }[setter] ?? -1 : null,
    done ? (extra.flow15 > 0 ? 0 : extra.flow15 < 0 ? 1 : 2) : null,
    done ? GRID_KEYS.indexOf(lowest) : null,
  ];
  const rows = questionsFor(keys).map(q => {
    const i = QUESTIONS.indexOf(q), mine = answers[i], name = [q.short, { grid }];
    if (mine == null) return { q: name, a: ['No answer given'], s: 'open' };
    if (truth[i] == null) return { q: name, a: ["You said {mine}. Checked at week's end.", { mine: q.opts[mine] }], s: 'open' };
    const real = truth[i] >= 0 ? q.opts[truth[i]] : 'another plant';
    return { q: name, a: ['You said {mine}. Answer: {real}.', { mine: q.opts[mine], real }], s: mine === truth[i] ? 'ok' : 'no' };
  });
  const guess = answers.hours ?? 12;
  rows.push(done
    ? { q: 'Red Alert hours', a: ['You said {mine} h. It was {real} h.', { mine: guess, real: sim.redHours }], s: Math.abs(guess - sim.redHours) <= 3 ? 'ok' : 'no' }
    : { q: 'Red Alert hours', a: ['You said {mine} h. {real} h so far.', { mine: guess, real: sim.redHours }], s: 'open' });
  return rows;
}

export default function Run({ stage, go, music, setMusic, keys: inPlay, week, fleet, answers, onFinish }) {
  const tr = useT();
  const [tab, setTab] = useState(0);
  const [side, setSide] = useState('events');
  const [chartTab, setChartTab] = useState('ph');
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [ev, setEv] = useState(week.current?.ev ?? { heat: true });
  const [ens, setEns] = useState(null);       // ensemble results or {error}
  const [, setTick] = useState(0);
  // The week lives in App, so coming back from Results shows the finished week instead of starting over
  if (!week.current) {
    week.current = { sim: createSim(fleet, inPlay), extra: { firstRed: null, topPrice: 0, setter: {}, flow15: 0, evSeen: new Set() } };
    step(week.current.sim, ev); track(week.current.sim, week.current.extra, ev);
  }
  const { sim: s, extra } = week.current;
  const keys = Object.keys(s.grids), solo = keys.length === 1;   // the grids in this week
  const place = solo ? GRIDS[keys[0]].name : 'Philippines';
  const events = EVENTS.filter(e => !solo || e.k !== 'cut');     // a grid on its own has no HVDC links to cut

  // The live loop: one in-game hour per second at 1x; stops at the end of the week
  const evRef = useRef(ev); evRef.current = ev;
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (s.t >= WEEK) { setPaused(true); return; }
      step(s, evRef.current); track(s, extra, evRef.current); setTick(t => t + 1);
    }, 1000 / speed);
    return () => clearInterval(id);
  }, [paused, speed, s, extra]);

  const N = g => s.grids[g].now;
  const hour = (s.t - 1) % 24, day = Math.floor((s.t - 1) / 24) + 1;
  const sumHist = f => s.grids[keys[0]].hist[f].map((_, i) => keys.reduce((a, g) => a + s.grids[g].hist[f][i], 0));
  const supply = chartTab === 'ph' ? sumHist('S') : s.grids[chartTab].hist.S;
  const demand = chartTab === 'ph' ? sumHist('D') : s.grids[chartTab].hist.D;

  const regions = Object.fromEntries(GRID_KEYS.map(g => { if (!keys.includes(g)) return [g, { fill: '#15261E', stroke: '#25392F' }]; const a = alertOf(N(g).rel); return [g, { fill: a.fill, stroke: a.stroke }]; }));
  const dots = keys.flatMap(g => TYPES.filter(t => s.grids[g].built[t.k]).map(t => {
    const [x, y] = toXY(...SITES[g][t.k][0]);
    return { x, y, color: t.color, ring: s.grids[g].online[t.k] < s.grids[g].built[t.k] };
  }));

  // Homes grid: 100 squares split by each grid's share of demand; dark = rotating brownout
  const totP = keys.reduce((a, g) => a + GRIDS[g].P, 0);
  let left = 100; const squares = [], homes = [];
  keys.forEach((g, ix) => {
    const n = ix === keys.length - 1 ? left : Math.round(GRIDS[g].P / totP * 100); left -= n;
    const now = N(g), dark = now.delta < 0 ? Math.max(1, Math.round(Math.min(1, -now.delta / now.D) * n)) : 0;
    const order = [...Array(n).keys()].sort((a, b) => ((a * 37 + s.t * 11) % n) - ((b * 37 + s.t * 11) % n));
    const off = new Set(order.slice(0, dark));
    for (let i = 0; i < n; i++) squares.push({ color: GRIDS[g].homeColor, off: off.has(i) });
    homes.push({ g, pct: Math.round((1 - dark / n) * 100) });
  });

  const runEnsemble = async () => {
    setEns({ loading: true });
    try {
      const r = await fetch('/api/ensemble', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fleet: Object.fromEntries(keys.map(g => [g, s.grids[g].built])), events: ev, weeks: 1000 }) });
      if (!r.ok) throw new Error(tr('The API answered {status}', { status: r.status }));
      setEns(await r.json());
    } catch (e) {
      setEns({ error: tr('{problem}. Locally, run "python dev_api.py" next to "npm run dev". On Vercel, check that api/ensemble.py deployed.', { problem: e.message }) });
    }
  };

  const rows = score(s, extra, answers);
  const done = s.t >= WEEK;
  const finish = () => { week.current.ev = ev; onFinish(summarize(s, rows, extra.evSeen)); };
  const back = () => { if (window.confirm(tr('Go back to your predictions? This week will be discarded, and a new one starts when you lock in again.'))) go('predict'); };
  const right = (<>
    <div className="icon-btn dk" style={{ fontSize: 14 }}>{tr('Day {d}', { d: day })} · {String(hour).padStart(2, '0')}:00</div>
    {done
      ? <button className="icon-btn" onClick={finish} style={{ background: '#F5B53D', borderColor: '#F5B53D', color: '#0B1712', fontWeight: 700 }} aria-label={tr('See the results')}>→<span className="lbl">{tr('See results')}</span></button>
      : <button className="icon-btn" onClick={() => setPaused(p => !p)} aria-label={tr(paused ? 'Resume' : 'Pause')}>{paused ? '▶' : '❚❚'}</button>}
    <div className="seg dk">{[1, 2, 5].map(v => <button key={v} className={speed === v ? 'on' : ''} style={{ minHeight: 34, padding: '0 10px' }} onClick={() => setSpeed(v)}>{v}×</button>)}</div>
  </>);

  return (
    <Screen stage={stage} step={3} go={go} back={back} music={music} setMusic={setMusic} right={right} tabs={['Map', solo ? 'Grid' : 'Grids', 'Chart', 'Events']} tab={tab} setTab={setTab}>
      <main className="main" style={{ display: 'flex', flexDirection: stage.phone ? 'column' : 'row', gap: 14 }}>

        <section className={`panel ${pg(tab, 0)}`} style={{ flex: stage.phone ? 1 : '0 0 360px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: 17 }}>{tr('{place}, live', { place })}</h2>
            <span style={{ fontSize: 12, color: '#F5B53D', fontWeight: 600 }}>{events.filter(e => ev[e.k]).map(e => tr(e.name)).join(', ') || tr('No events')}</span>
          </div>
          <PhMap regions={regions} dots={dots} flows={s.flow} zoom={solo ? keys[0] : null} label={solo ? tr('{grid} coloured by market state, with its plants', { grid: place }) : tr('The three grids coloured by market state, with plants and power flows')} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', fontSize: 12 }} className="muted">
            {[['#F08A3C', 'Shortage'], ['#F5D33D', 'Thin'], ['#5AA9F0', 'Surplus']].map(([c, l]) => <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 11, height: 11, borderRadius: 3, background: c }} />{tr(l)}</span>)}
            {!solo && <span>— {tr('power flow')}</span>}<span>◌ {tr('tripped plant')}</span>
          </div>
        </section>

        <div className={pg(tab, 1, 2)} style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className={pg(tab, 1)} style={{ display: 'grid', gridTemplateColumns: solo ? 'repeat(3, 1fr)' : stage.phone ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: 10 }}>
            {[[solo ? 'SUPPLY' : 'PH SUPPLY', fmt(keys.reduce((a, g) => a + N(g).S, 0)) + ' MW', '#8CC5F5'], [solo ? 'DEMAND' : 'PH DEMAND', fmt(keys.reduce((a, g) => a + N(g).D, 0)) + ' MW', '#F5B53D'],
              ['RED ALERT HOURS', `${s.redHours} h`, s.redHours ? '#F5A86E' : '#8CC5F5'], ...(solo ? [] : [['INTER-GRID FLOW', fmt(Math.abs(s.flow.lv) + Math.abs(s.flow.vm)) + ' MW', '#FFD27A']])].map(([l, v, c]) => (
              <div key={l} className="panel" style={{ padding: '10px 12px' }}><div className="label">{tr(l)}</div><div style={{ fontSize: stage.phone ? 16 : 19, fontWeight: 700, marginTop: 4, color: c }}>{v}</div></div>
            ))}
          </div>
          <div className={pg(tab, 1)} style={{ display: 'grid', gridTemplateColumns: stage.phone || solo ? '1fr' : 'repeat(3, 1fr)', gap: 10 }}>
            {keys.map(g => {
              const n = N(g), a = alertOf(n.rel), p = distribution(s.grids[g].counts);
              return (
                <section key={g} className="panel" style={{ borderTop: `4px solid ${a.stroke}`, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 17 }}>{GRIDS[g].name}</h3>
                    <span style={{ borderRadius: 7, padding: '4px 8px', fontSize: 10, fontWeight: 700, background: a.bg, color: a.fg }}>{tr(a.label)}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: stage.phone || solo ? 'repeat(4, auto)' : '1fr auto', gap: '4px 8px', fontSize: 12 }}>
                    {!solo && <><span className="muted">{tr('Supply')}</span><span style={{ color: '#8CC5F5', textAlign: 'right' }}>{fmt(n.S)} MW</span>
                    <span className="muted">{tr('Demand')}</span><span style={{ color: '#F5B53D', textAlign: 'right' }}>{fmt(n.D)} MW</span></>}
                    <span className="muted">{tr('Δ net')}</span><span style={{ color: a.text, textAlign: 'right', fontWeight: 700 }}>{sgn(n.delta)} MW</span>
                    <span className="muted">{tr('Price')}</span><span style={{ textAlign: 'right', fontWeight: 700 }}>{n.price >= PRICE_CAP ? tr('₱32 cap') : `₱${n.price.toFixed(2)}`}</span>
                  </div>
                  <div style={{ borderTop: '1px solid #25392F', paddingTop: 8 }}>
                    <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}><span>P(n)</span><span style={{ color: '#EAF2EC' }}>H = {entropy(p).toFixed(2)}</span></div>
                    <Bars values={p} colors={STATES.map(x => x.color)} height={stage.phone ? 26 : 40} highlight={n.n} titles={STATES.map((x, i) => `${tr(x.name)} ${Math.round(p[i] * 100)}%`)} />
                  </div>
                </section>
              );
            })}
          </div>
          <section className={`panel ${pg(tab, 2)}`} style={{ flex: 1, minHeight: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: 15 }}>{tr('Supply vs demand, last 24 hours')}</h3>
              {!solo && <div style={{ display: 'flex', gap: 4 }}>{[['ph', 'Philippines'], ...keys.map(g => [g, GRIDS[g].name])].map(([k, l]) => <button key={k} className={`chip-btn ${chartTab === k ? 'on' : ''}`} style={{ minHeight: 32, fontSize: 12 }} onClick={() => setChartTab(k)}>{tr(l)}</button>)}</div>}
            </div>
            <SupplyDemandChart supply={supply} demand={demand} />
            <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}><span>{tr('earlier')}</span><span>{tr('now')}</span></div>
            <div className="muted" style={{ display: 'flex', gap: 14, fontSize: 12 }}><span style={{ color: '#5AA9F0' }}>— {tr('Supply')} S(t)</span><span style={{ color: '#F5B53D' }}>— {tr('Demand')} D(t)</span></div>
          </section>
        </div>

        <div className={pg(tab, 3)} style={{ flex: stage.phone ? 1 : '0 0 340px', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <section className="panel" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><h3 style={{ fontSize: 15 }}>{tr('Homes with power')}</h3><span className="muted" style={{ fontSize: 11 }}>{tr('Dark = rotating brownout')}</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(20, 1fr)', gap: 2 }}>
              {squares.map((q, i) => <span key={i} style={{ aspectRatio: '1', borderRadius: 2, background: q.off ? '#1C2A24' : q.color, boxShadow: q.off ? `inset 0 0 0 1px ${q.color}88` : 'none' }} />)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${keys.length}, 1fr)`, gap: 14, fontSize: 12 }}>
              {homes.map(h => <span key={h.g} style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}><span style={{ width: 10, height: 10, borderRadius: 2, background: GRIDS[h.g].homeColor }} />{GRIDS[h.g].name}<b style={{ marginLeft: 'auto', width: '4ch', textAlign: 'right' }}>{h.pct}%</b></span>)}
            </div>
          </section>
          <section className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
            <div className="seg" role="tablist" style={{ background: '#0E1B15', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {[['events', 'Events'], ['prices', 'Prices'], ['preds', 'Predictions']].map(([k, l]) => <button key={k} role="tab" aria-selected={side === k} className={side === k ? 'on' : ''} onClick={() => setSide(k)}>{tr(l)}</button>)}
            </div>
            {side === 'events' && events.map(e => (
              <button key={e.k} aria-pressed={!!ev[e.k]} className={`chip-btn ${ev[e.k] ? 'on' : ''}`} style={{ display: 'flex', gap: 10, alignItems: 'center', textAlign: 'left', minHeight: 50, color: '#EAF2EC' }} onClick={() => setEv(x => ({ ...x, [e.k]: !x[e.k] }))}>
                <Icon d={e.icon} size={22} color="#F5B53D" /><span><b style={{ display: 'block', fontWeight: 600 }}>{tr(e.name)}</b><span className="muted" style={{ fontSize: 12 }}>{tr(e.desc)}</span></span>
              </button>
            ))}
            {side === 'prices' && (<>
              <PriceChart series={keys.map(g => ({ name: GRIDS[g].name, color: GRIDS[g].line, values: s.grids[g].hist.P }))} />
              <div className="muted small" style={{ display: 'flex', gap: 12 }}>{keys.map(g => <span key={g} style={{ color: GRIDS[g].line }}>— {GRIDS[g].name}</span>)}</div>
            </>)}
            {side === 'preds' && (<>
              {rows.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, paddingBottom: 6, borderBottom: '1px solid #1B2E24' }}>
                  <span style={{ width: 24, textAlign: 'center', color: r.s === 'ok' ? '#8CC5F5' : r.s === 'no' ? '#F5A86E' : '#9DB3A6' }}>{r.s === 'ok' ? '✓' : r.s === 'no' ? '✗' : '…'}</span>
                  <span>{tr(r.q)}<span className="muted" style={{ display: 'block', fontSize: 12 }}>{tr(r.a)}</span></span>
                </div>
              ))}
              <button className="primary" style={{ minHeight: 44, fontSize: 14, marginTop: 'auto', ...(done ? { background: 'transparent', border: '1px solid #F5B53D', color: '#F5B53D' } : {}) }} onClick={runEnsemble}>{tr('Run 1,000-week ensemble (Python)')}</button>
              {done && <button className="primary" style={{ minHeight: 44, fontSize: 14 }} onClick={finish}>{tr('Week over · see results →')}</button>}
            </>)}
          </section>
        </div>
      </main>

      {ens && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setEns(null)}>
          <section className="dialog" style={{ maxWidth: 760 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 24 }}>{tr('Ensemble analysis')}</h2>
              <button className="icon-btn" style={{ background: 'transparent' }} onClick={() => setEns(null)} aria-label={tr('Close')}><Icon d="M6 6l12 12M18 6 6 18" /></button>
            </div>
            {ens.loading && <p>{tr('Running 1,000 simulated weeks on the Python backend…')}</p>}
            {ens.error && <p style={{ color: '#F5A86E' }}>{ens.error}</p>}
            {ens.grids && (<>
              <p className="muted" style={{ marginTop: 0 }}>{tr('{weeks} weeks · on average {mean} Red Alert hours a week (1 in 10 weeks had {p90} or more).', { weeks: ens.weeks, mean: ens.redHours.mean.toFixed(1), p90: ens.redHours.p90.toFixed(0) })}</p>
              <div style={{ display: 'grid', gridTemplateColumns: stage.phone || solo ? '1fr' : 'repeat(3, 1fr)', gap: 12 }}>
                {keys.map(g => { const r = ens.grids[g]; return (
                  <div key={g} className="inset" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <b style={{ fontWeight: 600 }}>{GRIDS[g].name}</b>
                    <div className="small muted">{tr('P(n) from the runs (bars) vs master-equation steady state (outline)')}</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 60 }}>
                      {r.P.map((v, i) => (
                        <div key={i} style={{ flex: 1, height: '100%', position: 'relative' }}>
                          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${v * 100}%`, background: STATES[i].color, borderRadius: '3px 3px 0 0' }} />
                          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${r.steadyState[i] * 100}%`, border: '2px solid #EAF2EC', borderBottom: 0, borderRadius: '3px 3px 0 0' }} />
                        </div>
                      ))}
                    </div>
                    <div className="small">{tr('H = {h} (theory {theory}) · mean price ₱{price} · at cap {share}% of hours', { h: r.entropy.toFixed(2), theory: r.steadyEntropy.toFixed(2), price: r.price.mean.toFixed(2), share: Math.round(r.price.capShare * 100) })}</div>
                    <div className="small muted">{tr('Price histogram (₱/kWh bins)')}</div>
                    <Bars values={r.price.counts} colors={r.price.counts.map((_, i) => (i >= r.price.counts.length - 1 ? '#F08A3C' : '#5AA9F0'))} height={40} titles={r.price.counts.map((c, i) => tr('₱{from}–{to}: {n} hours', { from: r.price.bins[i], to: r.price.bins[i + 1], n: c }))} />
                  </div>); })}
              </div>
            </>)}
          </section>
        </div>
      )}
    </Screen>
  );
}
