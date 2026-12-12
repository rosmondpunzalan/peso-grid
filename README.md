# PESO-GRID
Probabilistic Electricity Supply, Outage, and Grid Simulator — AP 151 (Econophysics), Group 4.

A web game that treats the Philippine power market as a statistical-mechanics system:
plants trip at random (Bernoulli), demand fluctuates (Gaussian), grids share power over HVDC links,
the merit order sets the price, and the market state n is tracked to get P(n), a master equation and an entropy.

## Run it on your computer
```bash
npm install          # once
python dev_api.py    # terminal 1: the Python API on http://localhost:8000
npm run dev          # terminal 2: the app on http://localhost:5173
```
The app works without the API. The "Run 1,000-week ensemble" button uses it when it is running; when it is not, the button runs the same `api/ensemble.py` in the browser instead (see below).
Python needs numpy: `pip install -r requirements.txt`.

## Deploy
Push to GitHub, then import the repo on vercel.com (Framework preset: Vite). Vercel builds the
React app and turns `api/ensemble.py` into a Python function at `/api/ensemble`.

Static hosts with no Python (a static Hugging Face Space, GitHub Pages): upload the `dist/` folder from
`npm run build`. There is no `/api/ensemble` there, so the ensemble runs `api/ensemble.py` in the
browser with Pyodide (Python + numpy in WebAssembly, loaded from cdn.jsdelivr.net). The first run
downloads about 10 MB and takes a few seconds; the results are the same as the server's.

## Where things live
| Path | What it does |
|---|---|
| `src/lib/model.js` | All game numbers: plant types, sites, grids, events, questions. Calibrate here. |
| `src/lib/engine.js` | The hourly simulation (runs in the browser). |
| `src/lib/ensemble.js` | Runs the ensemble: the API if there is one, otherwise `api/ensemble.py` in the browser (`ensembleWorker.js`). |
| `api/ensemble.py` | Python ensemble: 1,000 weeks at once, P(n), α/β rates, master equation, entropy, price histogram. |
| `src/screens/` | Start, Build, Predict, Run and Results screens. |
| `src/lib/results.js` | Week summary for the Results screen, and the short share link (`#…`, no server needed). |
| `src/lib/fil.js` | Filipino text, keyed by the English text. Wrap new text in `tr('…')` (see `src/lib/i18n.js`) and add its Filipino here. |
| `src/components/` | Header/stage, map, charts. |
| `src/art/` | Landscape artwork (SVG). |
| `src/data/ph-map.json` | Philippine outlines (Natural Earth, public domain). |

All numbers are game values unless replaced with DOE data. Keep `api/ensemble.py` in step with `src/lib/engine.js`.
