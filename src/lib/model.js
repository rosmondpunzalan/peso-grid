// PESO-GRID model data.
// Every number here is a GAME VALUE for teaching. Swap in DOE figures (see README) when you calibrate.

// Plant types: unit size (MW), run cost (PHP/kWh), build cost (coins),
// trip = chance a running unit fails in one hour (Bernoulli), colour, icon (24x24 SVG path).
export const TYPES = [
  { k: 'solar',   name: 'Solar',       unit: 80,  run: 2.9, cost: 15, trip: 0,      color: '#F5D33D', tint: '#2A2710', trait: 'Daytime only, dips when cloudy',
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' },
  { k: 'hydro',   name: 'Hydro',       unit: 120, run: 3.2, cost: 22, trip: 0.002,  color: '#5AA9F0', tint: '#102338', trait: 'Weaker in the dry season',
    icon: 'M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11zM9 15a3 3 0 0 0 3 3' },
  { k: 'wind',    name: 'Wind',        unit: 60,  run: 3.5, cost: 14, trip: 0,      color: '#8FD3E8', tint: '#10282F', trait: 'Strongest in amihan season',
    icon: 'M12 11v11M9 22h6M12 11 10.2 3.2a1 1 0 0 1 1.9-.4zM12 11l7.4 3a1 1 0 0 1-.8 1.8zM12 11l-6.2 5a1 1 0 0 1-1.1-1.6z' },
  { k: 'geo',     name: 'Geothermal',  unit: 100, run: 4.1, cost: 25, trip: 0.0015, color: '#E39B7B', tint: '#2D1B14', trait: 'Steady day and night',
    icon: 'M2 21l6-9h3l1.5 2 1.5-2h2l6 9zM10 8c-1-1.5 1-2.5 0-4M14 8c-1-1.5 1-2.5 0-4' },
  { k: 'nuclear', name: 'Nuclear',     unit: 600, run: 4.5, cost: 90, trip: 0.0015, color: '#7BE0A8', tint: '#12291E', trait: 'What-if: huge, steady, costly',
    icon: 'M2 12a10 4 0 1 0 20 0a10 4 0 1 0-20 0M7 3.34a10 4 60 1 0 10 17.32a10 4 60 1 0-10-17.32M17 3.34a10 4 120 1 0-10 17.32a10 4 120 1 0 10-17.32M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0' },
  { k: 'coal',    name: 'Coal',        unit: 300, run: 5.2, cost: 30, trip: 0.004,  color: '#B4BECD', tint: '#1E2532', trait: 'Big baseload, trips now and then',
    icon: 'M3 21V12l5-3v3l5-3v3l5-3V3h3v18zM3 21h18M7 17h2M12 17h2' },
  { k: 'gas',     name: 'Natural gas', unit: 250, run: 6.8, cost: 28, trip: 0.003,  color: '#C9A7FF', tint: '#1F1838', trait: 'Flexible, follows the evening peak',
    icon: 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 3 2.5 3 0-3-1-5 0-8z' },
  { k: 'diesel',  name: 'Diesel',      unit: 50,  run: 14,  cost: 8,  trip: 0.006,  color: '#F08A3C', tint: '#2E1B0F', trait: 'Cheap to build, pricey to run',
    icon: 'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M2 21h14M7 8h4M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3' },
];
export const TYPE = Object.fromEntries(TYPES.map(t => [t.k, t]));

// Where each type may be built: [lon, lat, slots]. Inside a grid, WHICH site doesn't affect results;
// sites only cap how many units of a type a grid can hold.
export const SITE_RULE = {
  solar: 'flat, sunny land', hydro: 'big rivers with a drop', wind: 'windy coasts and ridges', geo: 'only near volcanoes',
  nuclear: 'coast with stable ground (Bataan only)', coal: 'coastal ports for coal ships', gas: 'next to an LNG terminal', diesel: 'almost anywhere',
};
export const SITES = {
  luzon: { solar: [[120.6, 15.5, 8], [121.0, 15.6, 6], [120.5, 17.5, 6]], hydro: [[120.69, 16.15, 3], [121.45, 16.83, 3], [121.15, 14.92, 3], [121.55, 14.35, 3]],
    wind: [[120.76, 18.53, 4], [121.6, 14.8, 3]], geo: [[123.68, 13.46, 3], [121.22, 14.1, 3], [123.95, 12.95, 3]], nuclear: [[120.29, 14.63, 2]],
    coal: [[119.95, 15.55, 10], [121.7, 13.9, 10], [120.8, 13.93, 10]], gas: [[121.08, 13.63, 14]], diesel: [[121.05, 14.45, 8], [121.0, 13.0, 6], [118.75, 9.75, 6]] },
  visayas: { solar: [[123.0, 10.95, 6], [123.85, 10.55, 4]], hydro: [[122.4, 11.2, 1], [124.2, 9.85, 1]], wind: [[122.0, 11.8, 2], [122.68, 10.55, 2]],
    geo: [[124.65, 11.12, 4], [123.2, 9.3, 3], [124.48, 11.55, 2]], nuclear: [], coal: [[123.75, 10.2, 3], [122.56, 10.72, 3]], gas: [[123.95, 10.95, 2]],
    diesel: [[124.95, 10.4, 4], [122.6, 11.55, 3], [125.0, 11.9, 3]] },
  mindanao: { solar: [[124.4, 6.9, 5], [125.3, 8.5, 5]], hydro: [[124.2, 8.0, 4], [124.95, 7.8, 4]], wind: [[126.05, 9.8, 1]], geo: [[125.15, 6.95, 2]],
    nuclear: [], coal: [[124.78, 8.58, 3], [125.65, 7.3, 3]], gas: [[125.17, 6.12, 2]], diesel: [[122.1, 6.95, 4], [125.5, 9.0, 3], [123.95, 7.6, 3]] },
};
export const capOf = (grid, type) => SITES[grid][type].reduce((a, s) => a + s[2], 0);

// Grids: P = peak demand scale (MW), budget (coins), preset fleet, colours.
export const GRID_KEYS = ['luzon', 'visayas', 'mindanao'];
export const GRIDS = {
  luzon:    { name: 'Luzon',    P: 11800, budget: 1800, homeColor: '#F5C451', line: '#F08A3C',
    preset: { solar: 10, hydro: 8, wind: 5, geo: 6, nuclear: 0, coal: 24, gas: 12, diesel: 10 },
    desc: 'Biggest grid, most plants, biggest demand.' },
  visayas:  { name: 'Visayas',  P: 2400,  budget: 600,  homeColor: '#6FD3C4', line: '#F5D33D',
    preset: { solar: 4, hydro: 1, wind: 2, geo: 9, nuclear: 0, coal: 4, gas: 0, diesel: 6 },
    desc: 'Island grid that leans on geothermal.' },
  mindanao: { name: 'Mindanao', P: 2450,  budget: 500,  homeColor: '#C9A7FF', line: '#8CC5F5',
    preset: { solar: 2, hydro: 8, wind: 0, geo: 1, nuclear: 0, coal: 5, gas: 0, diesel: 5 },
    desc: 'Hydro heavy, so dry spells hit it hard.' },
};

export const WEEK = 24 * 7;         // hours in a game

// Hourly demand shape (fraction of P), hour 0..23.
export const DEMAND_SHAPE = [0.62, 0.58, 0.56, 0.55, 0.56, 0.6, 0.68, 0.76, 0.84, 0.9, 0.95, 0.98, 1, 1, 0.99, 0.97, 0.94, 0.93, 0.95, 0.92, 0.86, 0.78, 0.7, 0.65];
export const DEMAND_NOISE = 0.015;  // Gaussian sigma as a fraction of demand
export const REPAIR = 0.08;         // chance a tripped unit comes back each hour
export const PRICE_CAP = 32;        // PHP/kWh
export const LINKS = { lv: 250, vm: 450 }; // HVDC sharing limits, MW (Luzon–Visayas, Visayas–Mindanao)

// Market states n = 0..4 from the relative imbalance rel = (S + imports - D) / D
export const STATES = [
  { name: 'Deep shortage', color: '#F08A3C' },
  { name: 'Shortage', color: '#F5A86E' },
  { name: 'Balanced', color: '#B9C4D6' },
  { name: 'Surplus', color: '#5AA9F0' },
  { name: 'Large surplus', color: '#8CC5F5' },
];
export const stateOf = rel => (rel < -0.05 ? 0 : rel < 0 ? 1 : rel < 0.04 ? 2 : rel < 0.15 ? 3 : 4);
export const ALERTS = [
  { label: 'RED ALERT', bg: '#F08A3C', fg: '#1A0E04', fill: '#5A2E12', stroke: '#F08A3C', text: '#F5A86E' },
  { label: 'YELLOW', bg: '#F5D33D', fg: '#1A1604', fill: '#4A4210', stroke: '#F5D33D', text: '#F5D33D' },
  { label: 'NORMAL', bg: '#17304A', fg: '#8CC5F5', fill: '#123456', stroke: '#5AA9F0', text: '#8CC5F5' },
];
export const alertOf = rel => ALERTS[rel < 0 ? 0 : rel < 0.04 ? 1 : 2];

export const EVENTS = [
  { k: 'heat',  name: 'Heatwave',              desc: 'Demand up 8%',            icon: TYPE.solar.icon },
  { k: 'typh',  name: 'Typhoon',               desc: 'Trip chance tripled',     icon: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8' },
  { k: 'mala',  name: 'Malampaya maintenance', desc: 'Gas output halved',       icon: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z' },
  { k: 'xmas',  name: 'Christmas Eve',         desc: 'Demand down 10%',         icon: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z' },
  { k: 'cloud', name: 'Cloudy day',            desc: 'Solar output down 60%',   icon: 'M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z' },
  { k: 'cut',   name: 'Cut the HVDC links',    desc: 'Each grid goes it alone', icon: 'M13 2 4 14h7l-1 8 9-12h-7z' },
];

// {grid} = the grid the price questions are about: Luzon, or the chosen grid in single-grid mode.
// multi = compares or links grids, so it is left out in single-grid mode.
export const QUESTIONS = [
  { t: 'Which grid hits a Red Alert first?', tag: 'Supply vs demand', short: "Red Alert first", multi: true, opts: ['Luzon', 'Visayas', 'Mindanao', 'None of them'] },
  { t: "How high will {grid}'s price go this week?", tag: 'Merit order', short: "{grid}'s top price", opts: ['₱5 to ₱8', '₱8 to ₱14', '₱14 to ₱25', 'Hits the ₱32 cap'] },
  { t: "Which plant sets {grid}'s price at the 7 PM peak?", tag: 'Marginal plant', short: "Price setter at 7 PM", opts: ['Coal', 'Natural gas', 'Geothermal', 'Diesel'] },
  { t: 'At the afternoon peak, which way does power flow on the Leyte–Luzon link?', tag: 'Interconnection', short: "HVDC flow direction", multi: true, opts: ['Visayas → Luzon', 'Luzon → Visayas', 'No flow', 'Keeps switching'] },
  { t: 'Which grid will be the most predictable (lowest entropy)?', tag: 'Entropy', short: "Most predictable grid", multi: true, opts: ['Luzon', 'Visayas', 'Mindanao', 'About the same'] },
];

export const questionsFor = keys => QUESTIONS.filter(q => keys.length > 1 || !q.multi);
export const priceGrid = keys => (keys.length > 1 ? 'luzon' : keys[0]);

// Map projection used by src/data/ph-map.json
export const toXY = (lon, lat) => [(lon - 116.8) * 52, (21.2 - lat) * 53.26];
