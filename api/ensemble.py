"""PESO-GRID ensemble analysis (Vercel Python function at /api/ensemble).

POST JSON:
  {"fleet": {"luzon": {"coal": 24, ...}, "visayas": {...}, "mindanao": {...}},
   "events": {"heat": true, ...}, "weeks": 1000, "seed": 1}
Only the grids listed in "fleet" are simulated; a grid sent alone has no HVDC sharing.

Runs many independent weeks at once (an ensemble), then for each grid returns
  - P(n): how often the market sat in each state n = 0..4 (deep shortage .. large surplus)
  - alpha_n, beta_n: hourly rates of moving up / down one state, estimated from the runs
  - the master-equation solution P_n(t) and its steady state, to compare with P(n)
  - the Shannon entropy H = -sum P ln P
  - a price histogram (fat tail = price spikes) and Red Alert hours per week

The model mirrors src/lib/engine.js. Keep the two in step when you change one.
"""
from http.server import BaseHTTPRequestHandler
import json
import numpy as np

TYPES = {  # unit MW, run cost PHP/kWh, trip chance per hour
    "solar": (80, 2.9, 0.0), "hydro": (120, 3.2, 0.002), "wind": (60, 3.5, 0.0),
    "geo": (100, 4.1, 0.0015), "nuclear": (600, 4.5, 0.0015), "coal": (300, 5.2, 0.004),
    "gas": (250, 6.8, 0.003), "diesel": (50, 14.0, 0.006),
}
ORDER = sorted(TYPES, key=lambda k: TYPES[k][1])  # merit order, cheapest first
GRIDS = {"luzon": 11800, "visayas": 2400, "mindanao": 2450}  # peak demand scale, MW
KEYS = ["luzon", "visayas", "mindanao"]
SHAPE = np.array([0.62, 0.58, 0.56, 0.55, 0.56, 0.6, 0.68, 0.76, 0.84, 0.9, 0.95, 0.98,
                  1, 1, 0.99, 0.97, 0.94, 0.93, 0.95, 0.92, 0.86, 0.78, 0.7, 0.65])
NOISE, REPAIR, CAP = 0.015, 0.08, 32.0
LINK_LV, LINK_VM = 250.0, 450.0
HOURS = 24 * 7
PRICE_BINS = np.array([0, 3, 4, 5, 6, 7, 10, 15, 20, 25, 30, 33])


def state_of(rel):
    return np.select([rel < -0.05, rel < 0, rel < 0.04, rel < 0.15], [0, 1, 2, 3], 4)


def availability(t, hour, ev, rng, w):
    if t == "solar":
        day = np.sin(np.pi * (hour - 6) / 12) if 6 <= hour <= 18 else 0.0
        return np.full(w, day * (0.4 if ev.get("cloud") else 1.0))
    if t == "wind":
        return 0.35 + 0.3 * rng.random(w)
    if t == "hydro":
        return np.full(w, 0.85)
    if t == "gas":
        return np.full(w, 0.5 if ev.get("mala") else 1.0)
    return np.ones(w)


def share(ma, mb, lim):
    """Positive = a sends to b. Halve the margin gap, cap at the link, export only from surplus."""
    fwd = np.clip(np.minimum((ma - mb) / 2, ma), 0, lim)
    back = np.clip(np.minimum((mb - ma) / 2, mb), 0, lim)
    return np.where(ma >= mb, fwd, -back)


def simulate(fleet, ev, weeks, seed):
    rng = np.random.default_rng(seed)
    w = weeks
    keys = [g for g in KEYS if g in fleet]
    online = {g: {t: np.full(w, int(fleet[g].get(t, 0))) for t in TYPES} for g in keys}
    states = {g: np.zeros((HOURS, w), dtype=int) for g in keys}
    prices = {g: np.zeros((HOURS, w)) for g in keys}
    red = np.zeros(w)
    for h in range(HOURS):
        hour = h % 24
        S, D, avail = {}, {}, {}
        for g in keys:
            avail[g] = {}
            for t, (unit, _, trip) in TYPES.items():
                built = int(fleet[g].get(t, 0))
                if not built:
                    continue
                on = online[g][t]
                on = on - rng.binomial(on, trip * (3 if ev.get("typh") else 1)) + rng.binomial(built - on, REPAIR)
                online[g][t] = on
                avail[g][t] = on * unit * availability(t, hour, ev, rng, w)
            S[g] = sum(avail[g].values()) if avail[g] else np.zeros(w)
            D[g] = GRIDS[g] * SHAPE[hour] * (1.08 if ev.get("heat") else 1) * (0.9 if ev.get("xmas") else 1) \
                * (1 + NOISE * rng.standard_normal(w))
        net = {g: np.zeros(w) for g in keys}
        open_ = 0.0 if ev.get("cut") else 1.0
        m = lambda g: S[g] + net[g] - D[g]
        for a, b, lim in (("mindanao", "visayas", LINK_VM), ("visayas", "luzon", LINK_LV)):
            if a in net and b in net:
                f = share(m(a), m(b), lim * open_)
                net[a] -= f; net[b] += f
        any_red = np.zeros(w, dtype=bool)
        for g in keys:
            need = D[g] - net[g]
            price = np.full(w, CAP)
            acc = np.zeros(w)
            for t in ORDER:  # walk the merit order
                if t not in avail[g]:
                    continue
                acc = acc + avail[g][t]
                hit = (acc >= need) & (price == CAP)
                price = np.where(hit, TYPES[t][1], price)
            rel = (S[g] + net[g] - D[g]) / D[g]
            states[g][h] = state_of(rel)
            prices[g][h] = price
            any_red |= rel < 0
        red += any_red
    return states, prices, red


def rates(states):
    """alpha_n = rate of n -> n+1, beta_n = rate of n -> n-1, per hour, from all observed transitions."""
    a = states[:-1].ravel(); b = states[1:].ravel()
    time_in = np.bincount(a, minlength=5).astype(float)
    up = np.bincount(a[b == a + 1], minlength=5).astype(float)
    down = np.bincount(a[b == a - 1], minlength=5).astype(float)
    with np.errstate(divide="ignore", invalid="ignore"):
        alpha = np.where(time_in > 0, up / time_in, 0.0)
        beta = np.where(time_in > 0, down / time_in, 0.0)
    alpha[4] = 0.0; beta[0] = 0.0
    return alpha, beta


def master_equation(alpha, beta, p0, t_max=48.0, dt=0.01):
    """dP_n/dt = alpha_{n-1} P_{n-1} + beta_{n+1} P_{n+1} - (alpha_n + beta_n) P_n."""
    q = np.zeros((5, 5))
    for n in range(5):
        q[n, n] = -(alpha[n] + beta[n])
        if n < 4: q[n + 1, n] = alpha[n]
        if n > 0: q[n - 1, n] = beta[n]
    p = p0.copy(); out = [p.tolist()]
    steps_per_hour = int(round(1 / dt))
    for _ in range(int(t_max)):
        for _ in range(steps_per_hour):
            p = p + dt * (q @ p)  # Euler step; the generator conserves probability
        out.append(p.tolist())
    # steady state: null vector of Q
    vals, vecs = np.linalg.eig(q)
    ss = np.real(vecs[:, np.argmin(np.abs(vals))]); ss = np.abs(ss) / np.abs(ss).sum()
    return out, ss.tolist()


def entropy(p):
    p = np.asarray(p); p = p[p > 0]
    return float(-(p * np.log(p)).sum())


def analyse(body):
    fleet = body.get("fleet") or {}
    if not any(g in fleet for g in KEYS):
        raise ValueError("fleet must include at least one of: " + ", ".join(KEYS))
    ev = body.get("events") or {}
    weeks = int(min(max(int(body.get("weeks", 1000)), 10), 2000))
    seed = int(body.get("seed", 1))
    states, prices, red = simulate(fleet, ev, weeks, seed)
    out = {"weeks": weeks, "hours": HOURS, "redHours": {"mean": float(red.mean()), "p90": float(np.percentile(red, 90))}, "grids": {}}
    for g in states:
        s = states[g]
        pn = (np.bincount(s.ravel(), minlength=5) / s.size).tolist()
        alpha, beta = rates(s)
        p0 = np.bincount(s[0], minlength=5) / s.shape[1]
        curve, steady = master_equation(alpha, beta, p0)
        hist, _ = np.histogram(prices[g].ravel(), bins=PRICE_BINS)
        out["grids"][g] = {
            "P": pn, "entropy": entropy(pn), "alpha": alpha.tolist(), "beta": beta.tolist(),
            "masterCurve": curve, "steadyState": steady, "steadyEntropy": entropy(steady),
            "price": {"bins": PRICE_BINS.tolist(), "counts": hist.tolist(), "mean": float(prices[g].mean()),
                      "capShare": float((prices[g] >= CAP).mean())},
        }
    return out


class handler(BaseHTTPRequestHandler):
    def _send(self, code, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length) or b"{}")
            self._send(200, analyse(body))
        except Exception as exc:  # report the problem instead of a blank 500
            self._send(400, {"error": str(exc)})

    def do_GET(self):
        self._send(200, {"ok": True, "usage": "POST a JSON body with fleet, events and weeks"})
