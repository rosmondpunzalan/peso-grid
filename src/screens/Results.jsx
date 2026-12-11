import { useEffect, useRef, useState } from 'react';
import { GRIDS, STATES, PRICE_CAP } from '../lib/model.js';
import { headline, eventNames, gridsIn, shareUrl } from '../lib/results.js';
import { Screen, Icon, pg } from '../components/ui.jsx';
import { useT } from '../lib/i18n.js';

const LINK = 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1';
const RESTART = 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5';
const MARK = { ok: ['M5 12l5 5 9-10', '#17304A', '#8CC5F5'], no: ['M6 6l12 12M18 6 6 18', '#2E1B0F', '#F5A86E'], open: ['M6 12h.01M12 12h.01M18 12h.01', '#1B2E24', '#9DB3A6'] };

// res comes from summarize() at the end of a run, or from a shared link (shared = true)
export default function Results({ stage, music, setMusic, res, shared, restart, back }) {
  const tr = useT();
  const when = t => tr('Day {d}, {h} {ampm}', { d: Math.floor(t / 24) + 1, h: ((t % 24) + 11) % 12 + 1, ampm: t % 24 < 12 ? 'AM' : 'PM' });
  const peso = p => (p >= PRICE_CAP ? tr('₱32 cap') : `₱${p.toFixed(2)}`);
  const [tab, setTab] = useState(0);
  const [toast, setToast] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const phone = stage.phone;
  const keys = gridsIn(res), solo = keys.length === 1;

  const right = res.preds.filter(p => p[2] === 'ok').length;
  const events = eventNames(res.events).map(e => tr(e));
  const tiles = [
    ['PREDICTIONS', `${right} / ${res.preds.length}`, tr(shared ? 'right, by the player' : 'right'), '#F5B53D'],
    ['RED ALERT HOURS', `${res.red} h`, tr('{n}% of the week', { n: Math.round((res.red / res.hours) * 100) }), res.red ? '#F5A86E' : '#8CC5F5'],
    ['HIGHEST PRICE', res.peak.price >= PRICE_CAP ? '₱32' : `₱${res.peak.price.toFixed(2)}`, `${res.peak.price >= PRICE_CAP ? `${tr('cap')}, ` : ''}${GRIDS[res.peak.grid].name} · ${when(res.peak.t)}`, res.peak.price >= PRICE_CAP ? '#F5A86E' : '#EAF2EC'],
    ['HOMES WITH POWER', `${res.homes.toFixed(1)}%`, tr('week average'), '#8CC5F5'],
  ];

  const share = async () => {
    const url = shareUrl(res);
    let msg = tr('Link copied');
    try {
      if (navigator.share && phone) { await navigator.share({ title: tr('My PESO-GRID week'), url }); msg = null; }
      else await navigator.clipboard.writeText(url);
    } catch (e) {
      if (e?.name === 'AbortError') msg = null;           // the person closed the share sheet
      else { window.prompt(tr('Copy this link:'), url); msg = null; } // clipboard blocked: show the link to copy by hand
    }
    if (msg) { setToast(msg); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 2500); }
  };

  return (
    <Screen stage={stage} step={4} go={restart} back={back} music={music} setMusic={setMusic} tabs={['Summary', solo ? 'Grid' : 'Grids', 'Predictions']} tab={tab} setTab={setTab}>
      <main className="main" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 1080, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: phone ? 10 : 16 }}>

          <div className={pg(tab, 0)} style={{ textAlign: 'center' }}>
            <div className="label" style={{ color: '#F5B53D', letterSpacing: '0.12em' }}>{tr(shared ? 'SHARED RESULTS · {n} HOURS SIMULATED' : 'WEEK COMPLETE · {n} HOURS SIMULATED', { n: res.hours })}</div>
            <h1 style={{ margin: '6px 0 4px', fontSize: phone ? 26 : 34, fontWeight: 500, lineHeight: 1.15 }}>{tr(headline(res))}</h1>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>{events.length ? events.join(', ') : tr('No events')} · {solo ? tr('{grid} grid only', { grid: GRIDS[keys[0]].name }) : tr(res.events.includes('cut') ? 'grids cut off' : '3 grids linked by HVDC')}</p>
          </div>

          <div className={pg(tab, 0)} style={{ display: 'grid', gridTemplateColumns: phone ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: phone ? 10 : 12 }}>
            {tiles.map(([l, v, sub, c]) => (
              <div key={l} className="panel" style={{ textAlign: 'center', padding: '14px 12px' }}>
                <div className="label">{tr(l)}</div>
                <div style={{ fontSize: phone ? 22 : 28, fontWeight: 600, marginTop: 4, color: c }}>{v}</div>
                <div className="muted small" style={{ marginTop: 2 }}>{sub}</div>
              </div>
            ))}
          </div>

          <div className={pg(tab, 1)} style={{ display: 'grid', gridTemplateColumns: phone || solo ? '1fr' : 'repeat(3, 1fr)', gap: phone ? 10 : 12, ...(solo ? { width: '100%', maxWidth: 540, alignSelf: 'center' } : {}) }}>
            {keys.map(g => {
              const r = res.grids[g];
              const flow = Math.abs(r.net) < 0.05 ? tr('none') : tr(r.net > 0 ? '{n} GWh in' : '{n} GWh out', { n: Math.abs(r.net).toFixed(1) });
              return (
                <section key={g} className="panel" style={{ borderTop: `4px solid ${GRIDS[g].homeColor}`, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: 17 }}>{GRIDS[g].name}</h3>
                    <span className="muted small">H = <b style={{ color: '#EAF2EC' }}>{r.H.toFixed(2)}</b></span>
                  </div>
                  <div role="img" aria-label={STATES.map((s, i) => `${tr(s.name)} ${Math.round(r.P[i] * 100)}%`).join(', ')} style={{ display: 'flex', height: 14, borderRadius: 4, overflow: 'hidden', gap: 2 }}>
                    {r.P.map((p, i) => p > 0 && <span key={i} title={`${tr(STATES[i].name)} ${Math.round(p * 100)}%`} style={{ flex: `${p} 1 0`, minWidth: 0, background: STATES[i].color }} />)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '3px 10px', fontSize: 12 }}>
                    <span className="muted">{tr('Red Alert hours')}</span><b style={{ textAlign: 'right', color: r.red > 5 ? '#F5A86E' : '#8CC5F5' }}>{r.red} h</b>
                    <span className="muted">{tr('Average price')}</span><span style={{ textAlign: 'right' }}>₱{r.avg.toFixed(2)}</span>
                    <span className="muted">{tr('Highest price')}</span><span style={{ textAlign: 'right' }}>{peso(r.max)}</span>
                    {!solo && <><span className="muted">{tr('Power shared')}</span><span style={{ textAlign: 'right' }}>{flow}</span></>}
                  </div>
                </section>
              );
            })}
          </div>
          <div className={`muted ${pg(tab, 1)}`} style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 14px', fontSize: 11, marginTop: -6 }}>
            <span>{tr('Time spent in each market state:')}</span>
            {STATES.map(s => <span key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />{tr(s.name)}</span>)}
          </div>

          <section className={`panel ${pg(tab, 2)}`} style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
              <h3 style={{ fontSize: 15 }}>{tr(shared ? 'Their predictions' : 'Your predictions')}</h3>
              <span style={{ fontSize: 13, color: '#F5B53D', fontWeight: 600 }}>{tr('{n} of {total} right', { n: right, total: res.preds.length })}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: phone ? '1fr' : 'repeat(2, 1fr)', columnGap: 24 }}>
              {res.preds.map(([q, a, s], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, padding: '7px 0', borderBottom: '1px solid #1B2E24' }}>
                  <span style={{ width: 24, height: 24, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center', background: MARK[s][1] }}><Icon d={MARK[s][0]} size={13} color={MARK[s][2]} width={3} /></span>
                  <span style={{ flex: 1, minWidth: 0 }}>{tr(q)}<span className="muted" style={{ display: 'block', fontSize: 12 }}>{tr(a)}</span></span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <div style={{ flex: 'none', position: 'relative', display: 'flex', justifyContent: 'center', gap: 12, padding: phone ? '8px 12px 10px' : '12px 20px 14px' }}>
        {toast && <div role="status" style={{ position: 'absolute', left: '50%', bottom: '100%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: '#1B2E24', border: '1px solid #36503F', borderRadius: 10, padding: '8px 12px', fontSize: 13 }}>{toast}</div>}
        <button className="primary" onClick={share} style={{ flex: phone ? 1 : 'none', minWidth: phone ? 0 : 200, padding: '0 22px', background: 'transparent', border: '1px solid #F5B53D', color: '#F5B53D' }}>
          <Icon d={LINK} size={18} width={2.2} />{tr('Share link')}
        </button>
        <button className="primary" onClick={restart} style={{ flex: phone ? 1 : 'none', minWidth: phone ? 0 : 200, padding: '0 22px' }}>
          <Icon d={RESTART} size={18} width={2.4} />{tr(shared ? 'Play your own' : 'Restart')}
        </button>
      </div>
    </Screen>
  );
}
