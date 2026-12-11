import { sha256Hex } from './hash'
import { normaliseAnswer } from './normalise'

/**
 * Check a `tests` checkpoint by running the student's code in the
 * Python worker (DESIGN.md 5.4).
 * @param {import('../python/runner').PythonRunner} runner
 * @param {string} code
 * @param {{id: string, functionName: string, cases: object[]}} checkpoint
 * @param {string} salt
 * @returns {Promise<{stdout: string, stderr: string, error: string|null, cases: object[], passed: boolean}>}
 */
export async function runTestsCheckpoint(runner, code, checkpoint, salt) {
  const result = await runner.check(code, {
    checkpointId: checkpoint.id,
    functionName: checkpoint.functionName,
    cases: checkpoint.cases,
    salt,
  })
  const passed = result.error === null && result.cases.every((c) => c.passed)
  return { ...result, passed }
}

/**
 * Check a `flag` checkpoint: pure string comparison, no Python
 * execution (DESIGN.md 7.5).
 * @param {string} answer the student's typed answer
 * @param {{id: string, normalise: string, expectedHash: string}} checkpoint
 * @param {string} salt
 * @returns {Promise<boolean>}
 */
export async function checkFlagCheckpoint(answer, checkpoint, salt) {
  const normalised = normaliseAnswer(answer, checkpoint.normalise)
  const hash = await sha256Hex(`${salt}|${checkpoint.id}|${normalised}`)
  return hash === checkpoint.expectedHash
}
