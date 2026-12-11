// Dedicated Python worker (DESIGN.md 7.4). Runs in its own thread so an
// infinite loop in student code cannot freeze the page; the main thread
// (runner.js) owns the timeout and terminates/respawns this worker.
import harnessSource from './harness.py?raw'

/** @type {Promise<any>|null} */
let pyodidePromise = null

/** @returns {Promise<any>} the loaded Pyodide instance, with the harness defined. */
function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      // Self-hosted under public/pyodide (DESIGN.md 7.4): no CDN, no
      // third-party request. indexURL is explicit so sibling asset
      // lookup never depends on where this worker script is served from.
      // Vite's dev server refuses to serve any /public file through its
      // ESM pipeline, even for a runtime-built specifier, so the module
      // is fetched as plain text and imported from a blob: URL instead
      // (indexURL below still points loadPyodide at the real /pyodide/
      // directory for the wasm/stdlib assets it loads itself).
      const pyodideSource = await (await fetch('/pyodide/pyodide.mjs')).text()
      const pyodideBlobUrl = URL.createObjectURL(new Blob([pyodideSource], { type: 'text/javascript' }))
      const { loadPyodide } = await import(/* @vite-ignore */ pyodideBlobUrl)
      URL.revokeObjectURL(pyodideBlobUrl)
      const pyodide = await loadPyodide({ indexURL: '/pyodide/' })
      pyodide.runPython(harnessSource)
      return pyodide
    })()
  }
  return pyodidePromise
}

self.onmessage = async (event) => {
  const message = event.data

  if (message.type === 'init') {
    try {
      await getPyodide()
      self.postMessage({ type: 'ready' })
    } catch (error) {
      self.postMessage({ type: 'init-error', message: String(error) })
    }
    return
  }

  let pyodide
  try {
    pyodide = await getPyodide()
  } catch (error) {
    self.postMessage({ id: message.id, type: 'error', message: String(error) })
    return
  }

  if (message.type === 'run') {
    try {
      const runFn = pyodide.globals.get('permafrost_run')
      const resultPy = runFn(message.code)
      const result = resultPy.toJs({ dict_converter: Object.fromEntries })
      resultPy.destroy()
      runFn.destroy()
      self.postMessage({ id: message.id, type: 'result', payload: result })
    } catch (error) {
      self.postMessage({ id: message.id, type: 'error', message: String(error) })
    }
    return
  }

  if (message.type === 'check') {
    try {
      const { checkpointId, functionName, cases, salt } = message.checkpoint
      const checkFn = pyodide.globals.get('permafrost_check')
      const casesPy = pyodide.toPy(cases)
      const resultPy = checkFn(message.code, functionName, casesPy, salt, checkpointId)
      const result = resultPy.toJs({ dict_converter: Object.fromEntries })
      resultPy.destroy()
      casesPy.destroy()
      checkFn.destroy()
      self.postMessage({ id: message.id, type: 'result', payload: result })
    } catch (error) {
      self.postMessage({ id: message.id, type: 'error', message: String(error) })
    }
    return
  }
}
