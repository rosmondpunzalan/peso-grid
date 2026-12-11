// PESO-GRID simulation engine (runs in the browser, one step = one hour).
//  - Each plant unit is a two-state system: online or tripped (Bernoulli trial every hour).
//  - Demand = daily shape x events x (1 + Gaussian noise).
//  - Grids share power over HVDC links, exporting only from their own surplus.
//  - Price = run cost of the last plant needed (merit order), or the cap in a shortage.
//  - Market state n (0..4) is tallied every hour to build P(n) and the entropy.
import { TYPES, TYPE, GRIDS, GRID_KEYS, DEMAND_SHAPE, DEMAND_NOISE, REPAIR, PRICE_CAP, LINKS, stateOf } from './model.js';

export function gauss() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const binom = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };

// Fraction of a unit's capacity available this hour
export function availability(type, hour, ev) {
  if (type === 'solar') return (hour >= 6 && hour <= 18 ? Math.sin(Math.PI * (hour - 6) / 12) : 0) * (ev.cloud ? 0.4 : 1);
  if (type === 'wind') return 0.35 + 0.3 * Math.random();
  if (type === 'hydro') return 0.85;
  if (type === 'gas') return ev.mala ? 0.5 : 1;
  return 1;
}

// fleet = { luzon: {solar: 10, ...}, visayas: {...}, mindanao: {...} }
// keys = the grids to simulate; one key = that grid runs alone, with no HVDC sharing
export function createSim(fleet, keys = GRID_KEYS) {
  const sim = { t: 0, redHours: 0, flow: { lv: 0, vm: 0 }, grids: {} };
  for (const g of keys) {
    const built = { ...fleet[g] };
    sim.grids[g] = { built, online: { ...built }, hist: { S: [], D: [], P: [] }, counts: [0, 0, 0, 0, 0], now: null,
      // running totals for the end-of-week results page
      week: { priceSum: 0, priceMax: 0, priceMaxAt: 0, redHours: 0, netMWh: 0, darkSum: 0 } };
  }
  return sim;
}

export function step(sim, ev = {}, keep = 24) {
  const hour = sim.t % 24, keys = Object.keys(sim.grids);
  const R = {};
  for (const g of keys) {
    const st = sim.grids[g];
    const blocks = [];
    for (const t of TYPES) {
      const built = st.built[t.k] || 0;
      if (!built) continue;
      let on = st.online[t.k];
      on = on - binom(on, t.trip * (ev.typh ? 3 : 1)) + binom(built - on, REPAIR);
      st.online[t.k] = on;
      blocks.push({ mw: on * t.unit * availability(t.k, hour, ev), cost: t.run });
    }
    const S = blocks.reduce((a, b) => a + b.mw, 0);
    const D = GRIDS[g].P * DEMAND_SHAPE[hour] * (ev.heat ? 1.08 : 1) * (ev.xmas ? 0.9 : 1) * (1 + DEMAND_NOISE * gauss());
    R[g] = { S, D, blocks, net: 0 };
  }

  // Inter-grid sharing: halve the margin gap, within the link limit, never exporting into one's own shortage
  const open = ev.cut ? 0 : 1;
  const margin = g => R[g].S + R[g].net - R[g].D;
  const share = (a, b, lim) => {
    if (!R[a] || !R[b]) return 0;
    const ma = margin(a), mb = margin(b);
    return ma >= mb ? Math.max(0, Math.min(lim, (ma - mb) / 2, ma)) : -Math.max(0, Math.min(lim, (mb - ma) / 2, mb));
  };
  const fvm = share('mindanao', 'visayas', LINKS.vm * open);
  if (fvm) { R.mindanao.net -= fvm; R.visayas.net += fvm; }
  const flv = share('visayas', 'luzon', LINKS.lv * open);
  if (flv) { R.visayas.net -= flv; R.luzon.net += flv; }
  sim.flow = { lv: flv, vm: fvm };

  let anyRed = false;
  for (const g of keys) {
    const r = R[g], st = sim.grids[g];
    const need = r.D - r.net;
    let price = PRICE_CAP, acc = 0;
    for (const b of [...r.blocks].sort((x, y) => x.cost - y.cost)) { acc += b.mw; if (acc >= need) { price = b.cost; break; } }
    const delta = r.S + r.net - r.D, rel = delta / r.D, n = stateOf(rel);
    if (rel < 0) anyRed = true;
    st.hist.S.push(r.S + r.net); st.hist.D.push(r.D); st.hist.P.push(price);
    if (st.hist.S.length > keep) { st.hist.S.shift(); st.hist.D.shift(); st.hist.P.shift(); }
    st.counts[n]++;
    const w = st.week;
    w.priceSum += price;
    if (price > w.priceMax) { w.priceMax = price; w.priceMaxAt = sim.t; }
    if (rel < 0) w.redHours++;
    w.netMWh += r.net;                                  // + imported, − exported (1 h steps, so MW = MWh)
    w.darkSum += Math.max(0, Math.min(1, -delta / r.D)); // share of homes in rotating brownout this hour
    st.now = { S: r.S, D: r.D, net: r.net, delta, rel, n, price };
  }
  if (anyRed) sim.redHours++;
  sim.t++;
  return sim;
}

export function distribution(counts) {
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  return counts.map(c => c / total);
}
export function entropy(p) {
  return -p.reduce((a, x) => a + (x > 0 ? x * Math.log(x) : 0), 0);
}
export const totalCapacity = built => TYPES.reduce((a, t) => a + (built[t.k] || 0) * t.unit, 0);
export const fleetCost = built => TYPES.reduce((a, t) => a + (built[t.k] || 0) * t.cost, 0);
export const expectedTripsPerDay = built => TYPES.reduce((a, t) => a + (built[t.k] || 0) * t.trip * 24, 0);
export { TYPE };
