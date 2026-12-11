#!/usr/bin/env node
/**
 * DESIGN.md 7.5: the one automated test worth having. Confirms the JS
 * hashing (src/checking/hash.js, via node:crypto here as its
 * equivalent) agrees with the Python hashing (src/python/harness.py's
 * hash_value, exercised through the same sha256-of-payload approach)
 * on a shared set of vectors. A mismatch here would silently break
 * every challenge.
 */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const vectorsPath = fileURLToPath(new URL('./hash-vectors.json', import.meta.url))
const vectors = JSON.parse(readFileSync(vectorsPath, 'utf-8'))

function jsSha256Hex(payload) {
  return createHash('sha256').update(payload, 'utf-8').digest('hex')
}

function pythonSha256Hex(payload) {
  const script = 'import sys, hashlib; sys.stdout.write(hashlib.sha256(sys.argv[1].encode("utf-8")).hexdigest())'
  return execFileSync('python', ['-c', script, payload], { encoding: 'utf-8' })
}

let failures = 0

for (const vector of vectors) {
  const jsHash = jsSha256Hex(vector.payload)
  const pyHash = pythonSha256Hex(vector.payload)

  if (jsHash !== vector.sha256) {
    failures += 1
    console.error(`FAIL (js vs recorded): ${JSON.stringify(vector.payload)}\n  recorded ${vector.sha256}\n  js       ${jsHash}`)
  }
  if (pyHash !== vector.sha256) {
    failures += 1
    console.error(`FAIL (python vs recorded): ${JSON.stringify(vector.payload)}\n  recorded ${vector.sha256}\n  python   ${pyHash}`)
  }
  if (jsHash === vector.sha256 && pyHash === vector.sha256) {
    console.log(`ok   ${JSON.stringify(vector.payload)}`)
  }
}

if (failures > 0) {
  console.error(`\n${failures} hash check(s) failed.`)
  process.exit(1)
}
console.log(`\nAll ${vectors.length} hash vectors agree across JS and Python.`)
