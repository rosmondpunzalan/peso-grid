// App language. Components call `const tr = useT()` and wrap their English text: tr('Play'), tr('Day {d}', { d: 3 }).
// The English text is the key; Filipino comes from fil.js, and anything missing there falls back to English.
import { createContext, useContext } from 'react';
import { FIL } from './fil.js';

export const LANGS = ['en', 'fil'];   // same order as the Language options on the Start screen

// tr(text, vars) fills {name} slots. Text values are translated too, so { grid: 'Philippines' } works.
// tr([text, vars]) does the same for messages that are stored first and shown later (scores, share links).
const translator = dict => {
  const look = s => dict[s] ?? s;
  return (text, vars) => {
    if (Array.isArray(text)) [text, vars] = text;
    return look(text).replace(/\{(\w+)\}/g, (slot, k) => {
      const v = vars?.[k];
      return v == null ? slot : typeof v === 'string' ? look(v) : String(v);
    });
  };
};
const TR = { en: translator({}), fil: translator(FIL) };

export const LangContext = createContext('en');
export const useT = () => TR[useContext(LangContext)];
