import { PythonRunner } from './runner'

/**
 * One Python worker shared across the whole app session (DESIGN.md
 * 4.2: Pyodide starts loading on the Start page so "the first Run is
 * not a long wait" on the Challenge page). A runner created and
 * destroyed per Challenge page mount would throw this preload away
 * and pay the wasm-compile and stdlib-unzip cost again on every
 * navigation; this singleton is created once, lazily, and kept for
 * the life of the tab. Its own timeout/restart handling (runner.js
 * `_restart`) already recreates its worker in place, so sharing it is
 * safe even after a timeout.
 */
let sharedRunner = null

/** @returns {PythonRunner} */
export function getSharedRunner() {
  if (!sharedRunner) sharedRunner = new PythonRunner()
  return sharedRunner
}
