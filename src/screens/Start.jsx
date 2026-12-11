import { useState } from 'react';
import sceneSvg from '../art/scene.svg?raw';
import { Icon, BOLT, MUSIC_ON, MUSIC_OFF } from '../components/ui.jsx';
import { TRACKS } from '../lib/useMusic.js';
import { useT } from '../lib/i18n.js';

const STEPS = [
  { t: 'Build', d: 'Pick power plants for each grid. Each type only fits certain sites (geothermal near volcanoes, hydro on rivers), but where you build inside a grid does not change the results. Watch your budget and keep enough reserve for the peak.', icon: 'M3 21V12l5-3v3l5-3v3l5-3V3h3v18zM3 21h18' },
  { t: 'Predict', d: 'Lock in your guesses: which grid gets a Red Alert first, how high prices go, where power flows.', icon: 'M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3zM9 20h6' },
  { t: 'Run', d: 'Hour by hour, plants randomly trip (Bernoulli) and demand swings (Gaussian). Throw events like a typhoon or a heatwave.', icon: BOLT },
  { t: 'Compare', d: 'See the market state probabilities P(n), the entropy, and how your predictions held up.', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
];
const PANELS = { howto: 'How to play', settings: 'Settings', credits: 'Credits and data sources' };
const GROUPS = [
  { k: 'track', label: 'Soundtrack', opts: TRACKS.map(t => t.name) },
  { k: 'mode', label: 'Default mode', opts: ['Whole Philippines', 'Single grid'] },
  { k: 'difficulty', label: 'Difficulty', opts: ['Easy', 'Normal', 'Typhoon season'] },
  { k: 'physics', label: 'Physics overlay (show equations on screen)', opts: ['On', 'Off'] },
  { k: 'language', label: 'Language', opts: ['English', 'Filipino'] },
];

export default function Start({ stage, go, music, setMusic, settings, setSettings }) {
  const tr = useT();
  const [panel, setPanel] = useState(null);
  const { phone, W, H, scale } = stage;
  const set = (k, v) => setSettings(s => ({ ...s, [k]: v }));
  const box = { width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})` };

  return (
    <div className={`start ${phone ? 'phone' : 'desk'}`}>
      <div style={{ position: 'absolute', inset: 0 }} dangerouslySetInnerHTML={{ __html: sceneSvg }} />
      <button className="icon-btn" onClick={() => setMusic(!music)} aria-label={tr('Mute or unmute music')}
        style={{ position: 'absolute', top: 20, right: 20, zIndex: 2, background: 'rgba(255,255,255,.88)', border: 0, color: '#0F2A1C' }}>
        <Icon d={music ? MUSIC_ON : MUSIC_OFF} />
      </button>

      <div className="content" style={box}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,.75)', borderRadius: 999, padding: '6px 14px 6px 6px' }}>
          <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#F5B53D', display: 'grid', placeItems: 'center' }}><Icon d={BOLT} size={18} color="#0F2A1C" width={2.4} /></span>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '.08em', color: '#1D3B2B' }}>AP 151 · ECONOPHYSICS · GROUP 4</span>
        </div>
        <h1>PESO-GRID</h1>
        <p className="sub">Probabilistic Electricity Supply, Outage, and Grid Simulator</p>
        <p className="dsc">{tr('Keep the lights on across Luzon, Visayas and Mindanao. Build power plants, predict the market, then watch statistical mechanics set the price.')}</p>
        <nav aria-label={tr('Main menu')} style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 380 }}>
          <button className="primary" style={{ minHeight: 64, fontSize: 20, borderRadius: 16, boxShadow: '0 6px 0 #C98A1A', color: '#0F2A1C' }} onClick={() => go('build')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>{tr('Play')}
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 6 }}>
            <button className="menu-btn" onClick={() => setPanel('howto')}>{tr('How to play')}</button>
            <button className="menu-btn" onClick={() => setPanel('settings')}>{tr('Settings')}</button>
            <button className="menu-btn" onClick={() => setPanel('credits')}>{tr('Credits')}</button>
          </div>
        </nav>
      </div>

      {panel && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setPanel(null)}>
          <section className="dialog" role="dialog" aria-modal="true" aria-label={tr(PANELS[panel])}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 28 }}>{tr(PANELS[panel])}</h2>
              <button className="icon-btn" style={{ background: 'transparent' }} onClick={() => setPanel(null)} aria-label={tr('Close')}><Icon d="M6 6l12 12M18 6 6 18" /></button>
            </div>
            {panel === 'howto' && (
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {STEPS.map((s, i) => (
                  <li key={s.t} style={{ display: 'flex', gap: 14 }}>
                    <span style={{ flex: 'none', width: 44, height: 44, borderRadius: 12, background: '#F5B53D', display: 'grid', placeItems: 'center' }}><Icon d={s.icon} size={24} color="#0F2A1C" /></span>
                    <span><b style={{ fontWeight: 600, fontSize: 17 }}>{i + 1}. {tr(s.t)}</b><span style={{ display: 'block', color: '#C3D4CA', lineHeight: 1.55, marginTop: 3 }}>{tr(s.d)}</span></span>
                  </li>
                ))}
              </ol>
            )}
            {panel === 'settings' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>{tr('Music')}</span>
                  <input type="checkbox" checked={music} onChange={e => setMusic(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#F5B53D' }} />
                </label>
                {[['volume', 'Music volume'], ['sfx', 'Sound effects']].map(([k, l]) => (
                  <label key={k} style={{ fontSize: 13, color: '#C3D4CA' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>{tr(l)}</span><span>{settings[k]}%</span></span>
                    <input type="range" min="0" max="100" value={settings[k]} onChange={e => set(k, Number(e.target.value))} style={{ width: '100%', accentColor: '#F5B53D' }} />
                  </label>
                ))}
                {GROUPS.map(g => (
                  <div key={g.k}>
                    <div style={{ fontSize: 13, color: '#C3D4CA', marginBottom: 8 }}>{tr(g.label)}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {g.opts.map((o, i) => <button key={o} className={`chip-btn ${settings[g.k] === i ? 'on' : ''}`} onClick={() => set(g.k, i)}>{tr(o)}</button>)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {panel === 'credits' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, lineHeight: 1.55, color: '#C3D4CA' }}>
                <p style={{ margin: 0 }}><b style={{ color: '#EAF2EC' }}>{tr('Made by Group 4')}</b> (Barajas, Damole, Nacague, Punzalan, Yap) - University of the Philippines Manila.</p>
                <p style={{ margin: 0 }}><b style={{ color: '#EAF2EC' }}>{tr('Reference data:')}</b> {tr('Department of Energy (DOE) Power Statistics; IEMOP. In-game prices are simulated and are not actual WESM prices.')}</p>
                <p style={{ margin: 0 }}><b style={{ color: '#EAF2EC' }}>{tr('Map outlines:')}</b> {tr('Natural Earth. Mindoro, Palawan and Masbate are off-grid in real life; the game treats them as part of the Luzon grid.')}</p>
                <p style={{ margin: 0 }}><b style={{ color: '#EAF2EC' }}>{tr('Music:')}</b> [Calm Lofi (VirtueXII) and Upbeat Chiptune (PlayOnLoop)]</p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
