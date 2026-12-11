import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { runBrowserCheck } from '../checking/browserCheck'
import { siteConfig } from '../config'
import { getSharedRunner } from '../python/sharedRunner'
import { useProgress, useProgressDispatch } from '../state/ProgressContext'
import { chooseVariant } from '../state/variant'

/**
 * Start page (DESIGN.md 4.2): story, name/group entry, browser check,
 * and Pyodide preloading. Loads the real, shared Python worker
 * (python/sharedRunner.js) so the first Run on a Challenge page reuses
 * it instead of starting cold. Name is locked once a student has
 * started: returning here shows a "Not you?" reset link instead of a
 * second entry form, so a second name can't silently overwrite the
 * first student's variant and progress.
 */
export default function Start() {
  const progress = useProgress()
  const dispatch = useProgressDispatch()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [group, setGroup] = useState('')
  const [checks] = useState(() => runBrowserCheck())
  const [preloadPct, setPreloadPct] = useState(10)
  const [preloadError, setPreloadError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!checks.every((check) => check.ok)) return
    getSharedRunner()
      .ready.then(() => setPreloadPct(100))
      .catch(() => setPreloadError('The Python engine could not load. Try a different browser, or use the IDE route.'))
  }, [checks])

  const allChecksPass = checks.every((check) => check.ok)
  const canStart = name.trim().length > 0 && allChecksPass && !submitting

  /** @param {import('react').FormEvent} event */
  async function handleSubmit(event) {
    event.preventDefault()
    if (!canStart) return
    setSubmitting(true)
    const variant = await chooseVariant(name)
    dispatch({ type: 'START_STUDENT', name: name.trim(), group: group.trim(), variant })
    navigate('/challenges')
  }

  function handleStartAgain() {
    if (!window.confirm('Start again? This resets your name, group and all progress, and cannot be undone.')) return
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="page">
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h1>{siteConfig.eventName}</h1>
        <div className="santa-card">
          <p className="santa-card__quote">
            Right, listen up. Somebody has been in the North Pole&rsquo;s servers and everything is a mess. The
            naughty list has no idea what it is. The sleigh logs are corrupted. The gift codes have stopped adding
            up. I need people who can read Python and keep calm. That is you. You have until the end of the
            morning. &mdash; ++Nikolas
          </p>
        </div>
        <p className="field-hint">
          Nothing leaves your browser: your name, group and progress stay on this computer, in an exported file,
          and in your results PDF. Nowhere else.
        </p>
      </section>

      <section className="panel panel--reading" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Before you start</h2>
        <ul className="status-list">
          {checks.map((check) => (
            <li key={check.name} className={check.ok ? 'status-ok' : 'status-fail'}>
              <span className="visually-hidden">{check.ok ? 'Passed. ' : 'Failed. '}</span>
              {check.label}
            </li>
          ))}
        </ul>
        {!allChecksPass && (
          <p style={{ marginTop: 'var(--space-4)' }}>
            Your browser is missing something this site needs. Download the starter files instead and work in
            your own IDE, then bring your answers back here.
          </p>
        )}

        <div style={{ marginTop: 'var(--space-4)' }}>
          <p className="field-hint">
            {preloadError ?? (preloadPct >= 100 ? 'Python engine ready.' : `Loading the Python engine: ${preloadPct}%`)}
          </p>
          <div className="progress-bar" role="progressbar" aria-valuenow={preloadPct} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-bar__fill" style={{ width: `${preloadPct}%` }} />
          </div>
        </div>
      </section>

      {progress.student ? (
        <section className="panel">
          <h2>Welcome back, {progress.student.name}</h2>
          <p>
            <Link to="/challenges">Go to the hub</Link> to carry on where you left off.
          </p>
          <p className="field-hint">
            Not you?{' '}
            <button type="button" className="button--secondary" onClick={handleStartAgain}>
              Start again
            </button>
          </p>
        </section>
      ) : (
        <form className="panel" onSubmit={handleSubmit}>
          <h2>Who&rsquo;s fixing this?</h2>
          <div className="field">
            <label htmlFor="student-name">Full name</label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="student-group">Group</label>
            <input
              id="student-group"
              type="text"
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              placeholder="e.g. T2A"
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="button--primary" disabled={!canStart}>
              Start the shift
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
