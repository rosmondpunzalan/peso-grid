// End-of-week results: turn the finished simulation into a small plain object,
// and pack it into / out of a short share link (#code), so a shared link needs no server or database.
import { TYPES, GRIDS, GRID_KEYS, EVENTS, LINKS, PRICE_CAP, QUESTIONS, WEEK, questionsFor, priceGrid } from './model.js';
import { distribution, entropy } from './engine.js';

const r2 = x => Math.round(x * 100) / 100;

// Scored predictions as [question, answer, 'ok' | 'no' | 'open']. Texts are [English text, slots] for tr().
// answers = {question index: option index, hours}; truth = the right option per question (null = not known yet, -1 = not an option)
export function scoreRows(keys, answers, truth, red, done) {
  const grid = GRIDS[priceGrid(keys)].name;
  const rows = questionsFor(keys).map(q => {
    const i = QUESTIONS.indexOf(q), mine = answers[i], name = [q.short, { grid }];
    if (mine == null) return [name, ['No answer given'], 'open'];
    if (truth[i] == null) return [name, ["You said {mine}. Checked at week's end.", { mine: q.opts[mine] }], 'open'];
    const real = truth[i] >= 0 ? q.opts[truth[i]] : 'another plant';
    return [name, ['You said {mine}. Answer: {real}.', { mine: q.opts[mine], real }], mine === truth[i] ? 'ok' : 'no'];
  });
  const guess = answers.hours ?? 12;
  rows.push(done
    ? ['Red Alert hours', ['You said {mine} h. It was {real} h.', { mine: guess, real: red }], Math.abs(guess - red) <= 3 ? 'ok' : 'no']
    : ['Red Alert hours', ['You said {mine} h. {real} h so far.', { mine: guess, real: red }], 'open']);
  return rows;
}

// Fill in everything that follows from the few numbers a share link carries (see `fields` below)
function complete(res) {
  const keys = gridsIn(res);
  for (const g of keys) {
    const r = res.grids[g];
    r.P = distribution(r.counts);
    r.H = r2(entropy(r.P));
    r.red = r.counts[0] + r.counts[1];   // Red Alert = the two shortage states
  }
  const top = keys.reduce((a, g) => (res.grids[g].max > res.grids[a].max ? g : a));
  res.peak = { grid: top, price: res.grids[top].max, t: res.peakAt };
  res.preds = scoreRows(keys, res.answers, res.truth, res.red, true);
  return res;
}

// sim: the engine state after the week; answers, truth: see scoreRows; eventsSeen: event keys used during the week
export function summarize(sim, answers, truth, eventsSeen) {
  const keys = Object.keys(sim.grids), week = g => sim.grids[g].week;
  const totP = keys.reduce((a, g) => a + GRIDS[g].P, 0);
  const dark = keys.reduce((a, g) => a + GRIDS[g].P * week(g).darkSum / sim.t, 0) / totP;   // average share of homes without power
  const top = keys.reduce((a, g) => (week(g).priceMax > week(a).priceMax ? g : a));
  return complete({
    v: 2, hours: sim.t, red: sim.redHours, homes: Math.round((1 - dark) * 1000) / 10, events: [...eventsSeen], peakAt: week(top).priceMaxAt,
    grids: Object.fromEntries(keys.map(g => [g, {
      counts: [...sim.grids[g].counts], avg: r2(week(g).priceSum / sim.t), max: week(g).priceMax,
      net: Math.round(week(g).netMWh / 100) / 10,   // GWh, + imported / − exported
    }])),
    answers: { ...answers }, truth,
  });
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

// --- Share link ---
// The link holds one big number, written in base 62 (letters and digits only, so chat apps never cut it short).
// Each field is one "digit" of it: x(value, size) packs a whole number 0..size-1 when writing, and returns it when reading.
// Changing the fields, or the order of TYPES, EVENTS, GRID_KEYS or QUESTIONS, breaks links that were already shared.
const SCOPES = [GRID_KEYS, ...GRID_KEYS.map(g => [g])];
const PRICES = [...TYPES.map(t => t.run), PRICE_CAP];         // the only prices the market can set
const NET = Math.round((LINKS.lv + LINKS.vm) * WEEK / 100);   // most a grid can import or export, in 0.1 GWh

function fields(x, r) {   // r = the result to write, or undefined when reading
  const keys = SCOPES[x(r && SCOPES.findIndex(s => s.join() === gridsIn(r).join()), SCOPES.length)], solo = keys.length === 1;
  const res = { v: 2, hours: WEEK, grids: {}, answers: {}, truth: [] };
  res.homes = x(r && Math.round(r.homes * 10), 1001) / 10;
  res.events = EVENTS.filter(e => x(r && +r.events.includes(e.k), 2)).map(e => e.k);
  res.peakAt = x(r?.peakAt, WEEK);
  for (const g of keys) {
    const from = r?.grids[g], counts = [];
    let left = WEEK;   // the five counts add up to the week, so the last one is whatever is left
    for (let n = 0; n < 4; n++) { counts[n] = x(from?.counts[n], left + 1); left -= counts[n]; }
    counts[4] = left;
    res.grids[g] = {
      counts, max: PRICES[x(from && PRICES.indexOf(from.max), PRICES.length)], avg: x(from && Math.round(from.avg * 100), PRICE_CAP * 100 + 1) / 100,
      net: solo ? 0 : (x(from && Math.round(from.net * 10) + NET, 2 * NET + 1) - NET) / 10,
    };
  }
  res.red = solo ? res.grids[keys[0]].counts[0] + res.grids[keys[0]].counts[1] : x(r?.red, WEEK + 1);
  for (const q of questionsFor(keys)) {
    const i = QUESTIONS.indexOf(q), mine = x(r && (r.answers[i] ?? -1) + 1, q.opts.length + 1);   // 0 = no answer
    if (mine) res.answers[i] = mine - 1;
    res.truth[i] = x(r && r.truth[i] + 1, q.opts.length + 1) - 1;
  }
  res.answers.hours = x(r && (r.answers.hours ?? 12), 49);
  return res;
}

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export function encodeResults(res) {
  const list = [];
  fields((v, size) => { list.push([v, size]); return v; }, res);
  let n = list.reduceRight((a, [v, size]) => a * BigInt(size) + BigInt(v), 1n), code = '';   // starts at 1: the end mark checked below
  for (; n; n /= 62n) code += DIGITS[n % 62n];
  return code;
}
export function decodeResults(code) {
  let n = [...code].reduceRight((a, c) => a * 62n + BigInt(DIGITS.indexOf(c)), 0n);
  const res = fields((_, size) => { const v = Number(n % BigInt(size)); n /= BigInt(size); return v; });
  return n === 1n ? complete(res) : null;   // anything else = a cut-off or mistyped link
}

// Older, longer links (#r=...): the whole results object as base64 JSON
function decodeOld(code) {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const res = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    return res && res.v === 1 && res.grids ? res : null;
  } catch { return null; }
}

// A result opened from an older link lacks the raw numbers, so it is passed on with that same link
export const shareUrl = res => (res.v === 1 ? window.location.href : `${window.location.origin}${window.location.pathname}#${encodeResults(res)}`);
export const resultsFromUrl = () => {
  const { hash } = window.location, old = hash.match(/^#r=([\w-]+)$/);
  if (old) return decodeOld(old[1]);
  return /^#[0-9A-Za-z]{1,80}$/.test(hash) ? decodeResults(hash.slice(1)) : null;
};
