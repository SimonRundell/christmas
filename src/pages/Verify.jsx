import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { siteConfig } from '../config'
import { challenges } from '../data/challenges'
import { decodeVerificationCode, plausibilityFlags, rebuildFromPayload } from '../pdf/verification'

/**
 * Verify page for Simon (DESIGN.md 8.4). Paste a code, or arrive from
 * the link in the PDF (`/verify#<code>`): decodes the payload,
 * rebuilds the breakdown and recomputes points from the public
 * scoring rules, checks the checksum, and raises plausibility flags.
 * Tamper-evident, not tamper-proof - stated plainly on the page.
 */
export default function Verify() {
  const location = useLocation()
  const [code, setCode] = useState(() => location.hash.replace(/^#/, ''))
  const [result, setResult] = useState(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (code) runCheck(code)
    // Only ever reacts to the hash present when this page first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function runCheck(codeToCheck) {
    setChecking(true)
    setResult(null)
    try {
      const { payload, checksumOk, error } = await decodeVerificationCode(codeToCheck, siteConfig.salt)
      if (error || !payload) {
        setResult({ error: error ?? 'That code could not be read.' })
        return
      }
      const { rows, recomputedTotal } = rebuildFromPayload(payload, challenges, siteConfig.hintPenaltyPct)
      const flags = await plausibilityFlags(payload, rows, recomputedTotal)
      setResult({ payload, checksumOk, rows, recomputedTotal, flags })
    } finally {
      setChecking(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (code.trim()) runCheck(code.trim())
  }

  return (
    <div className="page">
      <section className="panel">
        <h1>Verify a result</h1>
        <p>
          Paste a verification code from a student&rsquo;s PDF, or follow the link printed under it. This check is{' '}
          <strong>tamper-evident, not tamper-proof</strong>: it can show that a code has been altered, but a careful
          forgery with the right salt could still pass it.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="verify-code">Verification code</label>
            <textarea
              id="verify-code"
              rows={3}
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="button--primary" disabled={checking}>
              {checking ? 'Checking…' : 'Check code'}
            </button>
          </div>
        </form>
      </section>

      {result?.error && (
        <section className="panel" style={{ marginTop: 'var(--space-6)' }}>
          <p role="status" className="status-fail">
            {result.error}
          </p>
        </section>
      )}

      {result?.payload && (
        <section className="panel" style={{ marginTop: 'var(--space-6)' }}>
          <h2>Decoded result</h2>
          <p>
            {result.payload.name}
            {result.payload.group ? ` (${result.payload.group})` : ''} &middot; variant {result.payload.variant}
          </p>
          <p>
            Started: {new Date(result.payload.startedAt * 1000).toLocaleString('en-GB')} &middot; Generated:{' '}
            {new Date(result.payload.generatedAt * 1000).toLocaleString('en-GB')}
          </p>
          <p role="status" className={result.checksumOk ? 'status-ok' : 'status-fail'}>
            <span className="visually-hidden">{result.checksumOk ? 'Checksum matches. ' : 'Checksum does not match. '}</span>
            Checksum {result.checksumOk ? 'matches' : 'does not match'}.
          </p>
          <p>
            Recorded total: {result.payload.totalPoints} &middot; Recomputed total: {result.recomputedTotal}
          </p>

          <h3>Plausibility flags</h3>
          {result.flags.length === 0 ? (
            <p className="status-ok">
              <span className="visually-hidden">No flags raised. </span>
              Nothing stood out.
            </p>
          ) : (
            <ul className="status-list">
              {result.flags.map((flag) => (
                <li key={flag} className="status-fail">
                  <span className="visually-hidden">Flag: </span>
                  {flag}
                </li>
              ))}
            </ul>
          )}

          <h3>Breakdown</h3>
          <table className="results-table">
            <thead>
              <tr>
                <th>Challenge</th>
                <th>Tier</th>
                <th>Status</th>
                <th>Checkpoints</th>
                <th>Hints</th>
                <th>Attempts</th>
                <th>Active</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.tier}</td>
                  <td>{row.status}</td>
                  <td>
                    {row.checkpointsPassed}/{row.checkpointsTotal}
                  </td>
                  <td>{row.hintsUsed}</td>
                  <td>{row.attempts}</td>
                  <td>{row.activeSeconds}s</td>
                  <td>{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
