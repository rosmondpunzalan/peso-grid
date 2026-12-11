// End-of-week results: turn the finished simulation into a small plain object,
// and pack it into / out of a share link (#r=...), so a shared link needs no server or database.
import { GRIDS, GRID_KEYS, EVENTS } from './model.js';
import { distribution, entropy } from './engine.js';

const r2 = x => Math.round(x * 100) / 100;

// sim: the engine state after the week; rows: scored predictions; eventsSeen: event keys used during the week
export function summarize(sim, rows, eventsSeen) {
  const hours = sim.t, keys = Object.keys(sim.grids);
  const grids = {};
  for (const g of keys) {
    const st = sim.grids[g], w = st.week, P = distribution(st.counts);
    grids[g] = {
      P: P.map(x => Math.round(x * 1000) / 1000),
      H: r2(entropy(P)),
      red: w.redHours,
      avg: r2(w.priceSum / hours),
      max: r2(w.priceMax),
      maxAt: w.priceMaxAt,
      net: Math.round(w.netMWh / 100) / 10,   // GWh, + imported / − exported
      dark: w.darkSum / hours,                // average share of homes without power
    };
  }
  const totP = keys.reduce((a, g) => a + GRIDS[g].P, 0);
  const homes = 1 - keys.reduce((a, g) => a + GRIDS[g].P * grids[g].dark, 0) / totP;
  const peakGrid = keys.reduce((a, g) => (grids[g].max > grids[a].max ? g : a));
  return {
    v: 1, hours, red: sim.redHours, homes: Math.round(homes * 1000) / 10,
    events: [...eventsSeen], peak: { grid: peakGrid, price: grids[peakGrid].max, t: grids[peakGrid].maxAt },
    grids, preds: rows.map(r => [r.q, r.a, r.s]),
  };
}

// The grids in a result: all three, or just one after a single-grid week
export const gridsIn = res => GRID_KEYS.filter(g => res.grids[g]);

// Returns [English text, slots] for tr()
export function headline(res) {
  const keys = gridsIn(res);
  const worst = keys.reduce((a, g) => (res.grids[g].red > res.grids[a].red ? g : a));
  const calm = keys.reduce((a, g) => (res.grids[g].H < res.grids[a].H ? g : a));
  if (res.red === 0) return ['No Red Alerts all week'];
  if (worst === calm) return ['{grid} had a rough week', { grid: GRIDS[worst].name }];
  return ['{short} ran short, {calm} held steady', { short: GRIDS[worst].name, calm: GRIDS[calm].name }];
}

export const eventNames = keys => EVENTS.filter(e => keys.includes(e.k)).map(e => e.name);

// Base64url so the link survives chat apps; works for ₱ and arrows too
export function encodeResults(res) {
  const bytes = new TextEncoder().encode(JSON.stringify(res));
  let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeResults(code) {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const res = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    return res && res.v === 1 && res.grids ? res : null;
  } catch { return null; }
}
export const shareUrl = res => `${window.location.origin}${window.location.pathname}#r=${encodeResults(res)}`;
export const resultsFromUrl = () => {
  const m = window.location.hash.match(/^#r=([\w-]+)$/);
  return m ? decodeResults(m[1]) : null;
};
