import { useEffect, useRef, useState } from 'react';
import { GRIDS, GRID_KEYS } from './lib/model.js';
import { useStage } from './lib/useStage.js';
import { useMusic } from './lib/useMusic.js';
import Start from './screens/Start.jsx';
import Build from './screens/Build.jsx';
import Predict from './screens/Predict.jsx';
import Run from './screens/Run.jsx';
import Results from './screens/Results.jsx';
import { resultsFromUrl } from './lib/results.js';
import { LANGS, LangContext } from './lib/i18n.js';

const presetFleet = () => Object.fromEntries(GRID_KEYS.map(g => [g, { ...GRIDS[g].preset }]));

export default function App() {
  const stage = useStage();
  const fromLink = useState(resultsFromUrl)[0];     // someone opened a shared results link (#r=...)
  const [screen, setScreen] = useState(fromLink ? 'results' : 'start');
  const [results, setResults] = useState(fromLink);
  const [shared, setShared] = useState(!!fromLink);
  const [settings, setSettings] = useState({ music: true, volume: 70, sfx: 50, track: 0, mode: 0, difficulty: 1, physics: 0, language: 0 });
  const [fleet, setFleet] = useState(presetFleet);
  const [mode, setMode] = useState('all');           // 'all' = whole Philippines, 'single' = one grid
  const [region, setRegion] = useState('luzon');     // grid being built (and run, in single mode)
  const [answers, setAnswers] = useState({});        // predictions: {0: optionIndex, ..., hours: 12}

  const week = useRef(null);                         // the week being played {sim, extra, ev}; kept so Results can go back to it

  useMusic({ on: settings.music, volume: settings.volume, track: settings.track });
  const lang = LANGS[settings.language];
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);   // screen readers pick the right voice
  const setMusic = on => setSettings(s => ({ ...s, music: on }));
  const go = next => { if (next === 'run') week.current = null; setScreen(next); };   // locking in always starts a new week
  const common = { stage, go, music: settings.music, setMusic };

  // Restart: clear the week, the predictions and any shared link, and go back to the start screen
  const restart = () => {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
    setFleet(presetFleet()); setAnswers({}); setResults(null); setShared(false); setMode('all'); setRegion('luzon');
    setScreen('start');
  };
  const finish = res => { setResults(res); setShared(false); setScreen('results'); };

  const show = () => {
    if (screen === 'results' && results) return <Results {...common} res={results} shared={shared} restart={restart} back={shared ? restart : () => setScreen('run')} />;
    if (screen === 'start') return <Start {...common} settings={settings} setSettings={setSettings} />;
    if (screen === 'build') return <Build {...common} fleet={fleet} setFleet={setFleet} mode={mode} setMode={setMode} region={region} setRegion={setRegion} />;
    if (screen === 'predict') return <Predict {...common} fleet={fleet} answers={answers} setAnswers={setAnswers} />;
    return <Run {...common} week={week} fleet={fleet} answers={answers} onFinish={finish} />;
  };
  return <LangContext value={lang}>{show()}</LangContext>;
}
