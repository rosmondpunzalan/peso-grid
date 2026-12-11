import { useState } from 'react';
import { QUESTIONS, GRIDS, questionsFor, priceGrid } from '../lib/model.js';
import { totalCapacity } from '../lib/engine.js';
import { Screen, pg } from '../components/ui.jsx';
import { useT } from '../lib/i18n.js';

export default function Predict({ stage, go, music, setMusic, keys, fleet, answers, setAnswers }) {
  const tr = useT();
  const [tab, setTab] = useState(0);
  const pick = (q, o) => setAnswers(a => ({ ...a, [q]: o }));
  const hours = answers.hours ?? 12;
  const solo = keys.length === 1, grid = GRIDS[priceGrid(keys)].name;
  const shown = questionsFor(keys), total = shown.length + 1;   // + the Red Alert hours question
  const answered = shown.filter(q => answers[QUESTIONS.indexOf(q)] != null).length + (answers.hours != null ? 1 : 0);
  const card = { display: 'flex', flexDirection: 'column', gap: 8 };

  return (
    <Screen stage={stage} step={2} go={go} back={() => go('build')} music={music} setMusic={setMusic} tabs={solo ? ['Questions', 'Lock in'] : ['Q1 to 3', 'Q4 to 6', 'Lock in']} tab={tab} setTab={setTab}>
      <main className="main" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="lbl">
          <h1 style={{ fontSize: 26 }}>{tr('Make your predictions')}</h1>
          <p className="muted" style={{ margin: '2px 0 0', fontSize: 14 }}>{tr('Lock these in before the week runs. You get scored against what the simulation actually does.')}</p>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: stage.phone ? 'column' : 'row', gap: 14 }}>
          <div style={{ flex: stage.phone ? 'none' : 1, display: 'grid', gridTemplateColumns: stage.phone || solo ? '1fr' : 'repeat(3, 1fr)', gridTemplateRows: stage.phone ? 'none' : `repeat(${solo ? total : 2}, 1fr)`, gap: 12 }}>
            {shown.map((q, n) => { const i = QUESTIONS.indexOf(q); return (
              <section key={i} className={`panel ${pg(tab, n < 3 ? 0 : 1)}`} style={{ ...card, borderColor: answers[i] != null ? '#5C4712' : '#25392F' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="label" style={{ color: '#F5B53D' }}>{tr('QUESTION {n}', { n: n + 1 })}</span><span className="muted small">{tr(q.tag)}</span></div>
                <h2 style={{ fontSize: 16, lineHeight: 1.35, fontWeight: 600 }}>{tr(q.t, { grid })}</h2>
                <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {q.opts.map((o, j) => <button key={o} className={`chip-btn ${answers[i] === j ? 'on' : ''}`} style={{ minHeight: 44, textAlign: 'left' }} onClick={() => pick(i, j)}>{tr(o)}</button>)}
                </div>
              </section>); })}
            <section className={`panel ${pg(tab, solo ? 0 : 1)}`} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="label" style={{ color: '#F5B53D' }}>{tr('QUESTION {n}', { n: total })}</span><span className="muted small">{tr('Bernoulli outages')}</span></div>
              <label htmlFor="hrs" style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.35 }}>{tr(solo ? 'How many Red Alert hours will {grid} get this week?' : 'How many Red Alert hours will the whole country get this week?', { grid })}</label>
              <div style={{ marginTop: 'auto', fontSize: 30, fontWeight: 700, color: '#F5B53D' }}>{hours} h</div>
              <input id="hrs" type="range" min="0" max="48" value={hours} onChange={e => pick('hours', Number(e.target.value))} style={{ width: '100%', accentColor: '#F5B53D' }} />
            </section>
          </div>
          <aside className={pg(tab, solo ? 1 : 2)} style={{ width: stage.phone ? 'auto' : 330, flex: stage.phone ? 1 : 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <section className="panel" style={card}>
              <h2 style={{ fontSize: 18 }}>{tr('Your setup')}</h2>
              {keys.map(g => { const cap = totalCapacity(fleet[g]), m = (cap - GRIDS[g].P) / GRIDS[g].P; return (
                <div key={g} className="inset" style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', fontSize: 14 }}>
                  <b style={{ fontWeight: 600 }}>{GRIDS[g].name}</b><span className="small">{cap.toLocaleString('en-US')} MW · {m >= 0 ? '+' : ''}{Math.round(m * 100)}%</span>
                </div>); })}
            </section>
            <section className="panel" style={{ ...card, flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontWeight: 600 }}>{tr('Answered')}</b><span>{answered} / {total}</span></div>
              <div style={{ height: 10, background: '#0E1B15', borderRadius: 5, overflow: 'hidden' }}><div style={{ height: '100%', width: `${answered / total * 100}%`, background: '#F5B53D' }} /></div>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{tr('Why predict first? Guessing before you see the result shows whether your intuition about randomness matches what the ensemble actually does.')}</p>
              <button className="primary" style={{ marginTop: 'auto' }} onClick={() => go('run')}>{tr('Lock in and run the week ▶')}</button>
              <button className="chip-btn" style={{ border: 0, background: 'none', color: '#F5B53D' }} onClick={() => go('build')}>{tr('Back to building')}</button>
            </section>
          </aside>
        </div>
      </main>
    </Screen>
  );
}
