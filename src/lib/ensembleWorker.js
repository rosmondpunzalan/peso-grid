// Runs api/ensemble.py in the browser with Pyodide (Python + numpy compiled to WebAssembly).
// Used where there is no Python server, such as a static Hugging Face Space or GitHub Pages.
// It is the same file the server runs, so the results match it exactly for the same seed.
import source from '../../api/ensemble.py?raw';

const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
let ready = null;

async function boot() {
  const { loadPyodide } = await import(/* @vite-ignore */ PYODIDE + 'pyodide.mjs');
  const py = await loadPyodide({ indexURL: PYODIDE });
  await py.loadPackage('numpy');
  py.FS.writeFile('ensemble.py', source);   // into the working folder, so `import ensemble` finds it
  py.runPython('import ensemble, json');
  return py;
}

self.onmessage = async ({ data: { id, body } }) => {
  try {
    ready ??= boot().catch(e => { ready = null; throw e; });   // a failed download can be retried
    const py = await ready;
    py.globals.set('body_json', JSON.stringify(body));
    const out = py.runPython('json.dumps(ensemble.analyse(json.loads(body_json)))');
    self.postMessage({ id, result: JSON.parse(out) });
  } catch (e) {
    // A Python error carries the whole traceback; its last line is the message
    const msg = String(e?.message || e).trim().split('\n').pop();
    self.postMessage({ id, error: msg });
  }
};
