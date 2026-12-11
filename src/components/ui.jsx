import bandSvg from '../art/band.svg?raw';
import { useT } from '../lib/i18n.js';

export const Icon = ({ d, size = 20, color = 'currentColor', width = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const BOLT = 'M13 2 4 14h7l-1 8 9-12h-7z';
export const MUSIC_ON = 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z';
export const MUSIC_OFF = 'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6';

const STEP_NAMES = ['Start', 'Build', 'Predict', 'Run', 'Results'];

const BACK = 'M19 12H5M12 19l-7-7 7-7';

// Fixed-size, scaled screen with the header (back = what the Back button does), optional phone tabs and the night landscape band
export function Screen({ stage, step, go, back, music, setMusic, right, tabs, tab, setTab, children }) {
  const tr = useT();
  const { phone, W, H, scale, band } = stage;
  return (
    <div className={`app ${phone ? 'phone' : 'desk'}`}>
      <div className="band" style={{ height: band * scale }} dangerouslySetInnerHTML={{ __html: bandSvg.replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ') }} />
      <div className="stage" style={{ width: W, height: H, paddingBottom: band, transform: `translateX(-50%) scale(${scale})` }}>
        <header className="header">
          <div className="header-left">
            <button className="icon-btn" onClick={back} aria-label={tr('Back')}><Icon d={BACK} size={18} /><span className="lbl">{tr('Back')}</span></button>
            <button className="brand" onClick={() => go('start')} aria-label={tr('Back to the start screen')}>
              <span className="logo"><Icon d={BOLT} size={24} color="#0B1712" width={2.2} /></span>
              <span className="brand-name lbl">PESO-GRID</span>
            </button>
          </div>
          <ol className="steps">
            {STEP_NAMES.map((n, i) => <li key={n} className={i === step ? 'on' : ''}>{i + 1}<span className="lbl"> · {tr(n)}</span></li>)}
          </ol>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {right}
            <button className="icon-btn" onClick={() => setMusic(!music)} aria-label={tr('Mute or unmute music')}>
              <Icon d={music ? MUSIC_ON : MUSIC_OFF} size={18} color="#F5B53D" /><span className="lbl">{tr(music ? 'Music on' : 'Music off')}</span>
            </button>
          </div>
        </header>
        {tabs && (
          <div className="ptabs" role="tablist" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
            {tabs.map((t, i) => <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{tr(t)}</button>)}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// Class for a block that shows on phone sub-page(s) `pages` (desktop shows everything)
export const pg = (tab, ...pages) => `pg ${pages.includes(tab) ? 'on' : ''}`;
