"""Run the Python API on your computer while you develop.

    python dev_api.py

It serves api/ensemble.py at http://localhost:8000/api/ensemble.
`npm run dev` forwards /api requests here (see vite.config.js).
On Vercel this file is not used: Vercel runs api/ensemble.py by itself.
"""
from http.server import HTTPServer
import importlib.util, os

spec = importlib.util.spec_from_file_location("ensemble", os.path.join(os.path.dirname(__file__), "api", "ensemble.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

if __name__ == "__main__":
    print("PESO-GRID API on http://localhost:8000/api/ensemble  (Ctrl+C to stop)")
    HTTPServer(("127.0.0.1", 8000), mod.handler).serve_forever()
