/**
 * Main-thread owner of the Python worker (DESIGN.md 7.4). Owns the
 * timer: a run/check call that does not respond within its timeout
 * terminates the worker and spins up a fresh one, so one infinite loop
 * never permanently wedges the page.
 */

const RUN_TIMEOUT_MS = 5000
const CHECK_TIMEOUT_MS = 10000

export class PythonTimeoutError extends Error {}

export class PythonRunner {
  constructor() {
    /** @type {Worker|null} */
    this.worker = null
    /** @type {Promise<void>} */
    this.ready = Promise.resolve()
    this.nextId = 1
    /** @type {Map<number, {resolve: Function, reject: Function, timer: ReturnType<typeof setTimeout>}>} */
    this.pending = new Map()
    this._spawn()
  }

  _spawn() {
    this.worker = new Worker(new URL('./pythonWorker.js', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event) => this._handleMessage(event.data)
    this.worker.onerror = () => this._failAllPending('The Python engine crashed. Restarting it.')
    this.ready = new Promise((resolve, reject) => {
      this._resolveReady = resolve
      this._rejectReady = reject
    })
    this.worker.postMessage({ type: 'init' })
  }

  _handleMessage(data) {
    if (data.type === 'ready') {
      this._resolveReady()
      return
    }
    if (data.type === 'init-error') {
      this._rejectReady(new Error(data.message))
      return
    }
    const pending = this.pending.get(data.id)
    if (!pending) return
    this.pending.delete(data.id)
    clearTimeout(pending.timer)
    if (data.type === 'error') pending.reject(new Error(data.message))
    else pending.resolve(data.payload)
  }

  _failAllPending(message) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer)
      pending.reject(new Error(message))
    }
    this.pending.clear()
    this._spawn()
  }

  /**
   * @param {{type: 'run'|'check', code: string, checkpoint?: object}} message
   * @param {number} timeoutMs
   * @returns {Promise<any>}
   */
  async _send(message, timeoutMs) {
    await this.ready
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        this._restart()
        reject(new PythonTimeoutError('Your code ran for too long. Is there an infinite loop?'))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      this.worker.postMessage({ id, ...message })
    })
  }

  _restart() {
    this.worker.terminate()
    this._spawn()
  }

  /**
   * Run student code once, as the "Run" button does.
   * @param {string} code
   * @returns {Promise<{stdout: string, stderr: string, error: string|null}>}
   */
  run(code) {
    return this._send({ type: 'run', code }, RUN_TIMEOUT_MS)
  }

  /**
   * Check a `tests` checkpoint.
   * @param {string} code
   * @param {{checkpointId: string, functionName: string, cases: object[], salt: string}} checkpoint
   * @returns {Promise<{stdout: string, stderr: string, error: string|null, cases: object[]}>}
   */
  check(code, checkpoint) {
    return this._send({ type: 'check', code, checkpoint }, CHECK_TIMEOUT_MS)
  }

  destroy() {
    this.worker?.terminate()
  }
}
