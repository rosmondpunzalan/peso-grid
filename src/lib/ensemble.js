// The 1,000-week ensemble. Uses the Python API at /api/ensemble when there is one (Vercel, or
// `python dev_api.py` locally); where there is none (a static Hugging Face Space, GitHub Pages),
// runs the same api/ensemble.py in the browser instead (see ensembleWorker.js).

let noApi = false;   // once the API is missing, go straight to the browser
let worker = null, nextId = 0;
const waiting = new Map();

function inBrowser(body) {
  if (!worker) {
    worker = new Worker(new URL('./ensembleWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const p = waiting.get(data.id); waiting.delete(data.id);
      data.error ? p?.reject(new Error(data.error)) : p?.resolve(data.result);
    };
    worker.onerror = e => {
      for (const p of waiting.values()) p.reject(new Error(e.message || 'The Python worker stopped'));
      waiting.clear(); worker = null;
    };
  }
  const id = nextId++;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); worker.postMessage({ id, body }); });
}

// onBrowser() is called when the run moves to the browser, so the screen can say so
export async function runEnsemble(body, onBrowser) {
  if (!noApi) {
    let r = null;
    try {
      r = await fetch('/api/ensemble', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    } catch { /* no server at all */ }
    if (r && (r.headers.get('content-type') || '').includes('application/json')) {
      const data = await r.json().catch(() => null);
      if (r.ok && data?.grids) return data;
      if (r.status === 400 && data?.error) throw new Error(data.error);   // the API ran and rejected the input
    }
    noApi = true;   // 404/405, an HTML page, a timeout…: there is no working API here
  }
  onBrowser?.();
  return inBrowser(body);
}
