import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { checkFlagCheckpoint, runTestsCheckpoint } from '../checking/checkpoints'
import CodeEditor from '../components/CodeEditor'
import { siteConfig } from '../config'
import { getChallenge, getVariant } from '../data/challenges'
import { getSharedRunner } from '../python/sharedRunner'
import { useProgress, useProgressDispatch } from '../state/ProgressContext'

/**
 * Single challenge page: brief and checkpoints on the left, a
 * Monaco workbench and console on the right (DESIGN.md 4.4). The
 * first fully wired challenge (`caesar-card`) exercises both
 * checkpoint kinds end to end; later challenges reuse this page
 * unchanged once their content exists in challenges.generated.json.
 */
export default function Challenge() {
  const { id } = useParams()
  const progress = useProgress()
  const dispatch = useProgressDispatch()

  const challenge = getChallenge(id)
  const variantIndex = progress.variant ?? 0
  const variant = challenge ? getVariant(challenge, variantIndex) : null
  const challengeProgress = progress.challenges[id]

  const [stubText, setStubText] = useState('')
  const [code, setCode] = useState(challengeProgress?.code ?? '')
  const [consoleOutput, setConsole] = useState({ stdout: '', stderr: '', error: null })
  const [checkpointResults, setCheckpointResults] = useState({})
  const [running, setRunning] = useState(false)
  const [flagAnswer, setFlagAnswer] = useState('')
  const [flagMessage, setFlagMessage] = useState(null)
  const [flagWrongCount, setFlagWrongCount] = useState(0)
  const [cooldownUntil, setCooldownUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const runnerRef = useRef(null)
  if (runnerRef.current === null) runnerRef.current = getSharedRunner()

  useEffect(() => {
    dispatch({ type: 'OPEN_CHALLENGE', id })
  }, [dispatch, id])

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [cooldownUntil])

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && document.hasFocus()) {
        dispatch({ type: 'ADD_ACTIVE_SECONDS', id, seconds: 5 })
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [dispatch, id])

  useEffect(() => {
    if (!challenge) return
    let cancelled = false
    fetch(`/stubs/${challenge.id}-v${variantIndex}.py`)
      .then((response) => response.text())
      .then((text) => {
        if (cancelled) return
        setStubText(text)
        if (!challengeProgress?.code) setCode(text)
      })
    return () => {
      cancelled = true
    }
  }, [challenge, variantIndex, challengeProgress?.code])

  if (!challenge || !variant) {
    return (
      <div className="page">
        <section className="panel">
          <h1>Challenge not found</h1>
          <p>
            <Link to="/challenges">Back to the hub</Link>
          </p>
        </section>
      </div>
    )
  }

  const testsCheckpoints = variant.checkpoints.filter((checkpoint) => checkpoint.kind === 'tests')
  const flagCheckpoint = variant.checkpoints.find((checkpoint) => checkpoint.kind === 'flag')
  const hintsUsed = challengeProgress?.hintsUsed ?? 0
  const passedCheckpoints = challengeProgress?.passedCheckpoints ?? []

  function handleCodeChange(value) {
    setCode(value)
    dispatch({ type: 'SET_CODE', id, code: value })
  }

  async function handleRun() {
    setRunning(true)
    try {
      const result = await runnerRef.current.run(code)
      setConsole(result)
    } catch (error) {
      setConsole({ stdout: '', stderr: '', error: error.message })
    } finally {
      setRunning(false)
    }
  }

  async function handleCheck() {
    if (testsCheckpoints.length === 0) return
    setRunning(true)
    try {
      const results = {}
      let stdout = ''
      let stderr = ''
      let error = null
      let allPassed = true
      for (const checkpoint of testsCheckpoints) {
        const result = await runTestsCheckpoint(runnerRef.current, code, checkpoint, siteConfig.salt)
        results[checkpoint.id] = result
        stdout += result.stdout
        stderr += result.stderr
        if (result.error) error = result.error
        if (!result.passed) allPassed = false
      }
      setConsole({ stdout, stderr, error })
      setCheckpointResults(results)
      dispatch({ type: 'RECORD_ATTEMPT', id, correct: allPassed })
      for (const checkpoint of testsCheckpoints) {
        if (results[checkpoint.id].passed) {
          dispatch({
            type: 'PASS_CHECKPOINT',
            id,
            checkpointId: checkpoint.id,
            allCheckpointIds: variant.checkpoints.map((c) => c.id),
          })
        }
      }
    } catch (error) {
      setConsole({ stdout: '', stderr: '', error: error.message })
    } finally {
      setRunning(false)
    }
  }

  async function handleSubmitFlag(event) {
    event.preventDefault()
    if (!flagCheckpoint || now < cooldownUntil) return
    const correct = await checkFlagCheckpoint(flagAnswer, flagCheckpoint, siteConfig.salt)
    dispatch({ type: 'RECORD_ATTEMPT', id, correct })
    if (correct) {
      dispatch({
        type: 'PASS_CHECKPOINT',
        id,
        checkpointId: flagCheckpoint.id,
        allCheckpointIds: variant.checkpoints.map((c) => c.id),
      })
      setFlagMessage({ ok: true, text: 'Correct. That checkpoint is banked.' })
      setFlagWrongCount(0)
    } else {
      const nextWrongCount = flagWrongCount + 1
      const cooldownMs = nextWrongCount >= 5 ? 30000 : 3000
      setFlagWrongCount(nextWrongCount)
      setCooldownUntil(Date.now() + cooldownMs)
      setNow(Date.now())
      setFlagMessage({ ok: false, text: 'Not quite. Check you typed only what the instructions above ask for (no extra words), then try again.' })
    }
  }

  function handleReset() {
    if (!window.confirm('Reset this challenge to its starter file? Your current code will be lost.')) return
    setCode(stubText)
    dispatch({ type: 'SET_CODE', id, code: stubText })
  }

  function handleRevealHint(index) {
    const pct = siteConfig.hintPenaltyPct?.[index + 1] ?? 0
    if (!window.confirm(`Reveal hint ${index + 1}? This sets this challenge's hint penalty to ${pct}%. Continue?`)) {
      return
    }
    dispatch({ type: 'USE_HINT', id })
  }

  function handleLoadFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    file.text().then((text) => handleCodeChange(text))
    event.target.value = ''
  }

  async function handlePasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText()
      handleCodeChange(text)
    } catch {
      setConsole((prev) => ({ ...prev, error: 'Could not read the clipboard. Paste into the editor instead.' }))
    }
  }

  function handleUseLastLine() {
    const lines = consoleOutput.stdout.trim().split('\n')
    const lastLine = lines[lines.length - 1] ?? ''
    setFlagAnswer(lastLine)
  }

  const cooldownSecondsLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000))

  return (
    <div className="page challenge-page">
      <p>
        <Link to="/challenges">&larr; Back to the hub</Link>
      </p>
      <div className="challenge-layout">
        <section className="panel panel--reading challenge-brief">
          <span className={`tier-badge tier-badge--${challenge.tier}`}>{challenge.tier}</span>
          <h1>{challenge.title}</h1>
          <p>{challenge.story}</p>
          <p>{challenge.brief}</p>

          {challengeProgress?.status === 'solved' && (
            <p className="solved-banner status-ok" role="status">
              <span className="visually-hidden">Solved. </span>
              Solved! All checkpoints banked.
            </p>
          )}

          <h2>Checkpoints</h2>
          <ul className="status-list">
            {variant.checkpoints.map((checkpoint) => (
              <li
                key={checkpoint.id}
                className={passedCheckpoints.includes(checkpoint.id) ? 'status-ok' : 'status-pending'}
              >
                <span className="visually-hidden">
                  {passedCheckpoints.includes(checkpoint.id) ? 'Complete. ' : 'Not yet complete. '}
                </span>
                {checkpoint.kind === 'tests' ? `Tests: ${checkpoint.functionName}` : 'Submit your answer'} &mdash;{' '}
                {checkpoint.weight} points
              </li>
            ))}
          </ul>

          <h2>Hints</h2>
          {challenge.hints.map((hint, index) => (
            <details key={hint} open={index < hintsUsed} className="hint">
              <summary>
                Hint {index + 1} {index >= hintsUsed && '(reveals on click, costs points)'}
              </summary>
              {index < hintsUsed ? (
                <p>{hint}</p>
              ) : index === hintsUsed ? (
                <button type="button" onClick={() => handleRevealHint(index)}>
                  Reveal hint {index + 1} (costs points)
                </button>
              ) : (
                <p className="field-hint">Reveal the earlier hints first.</p>
              )}
            </details>
          ))}

          {challengeProgress?.status === 'solved' && (
            <>
              <h2>Elf Notes</h2>
              <p>{challenge.notes}</p>
            </>
          )}

          <p>
            <a href={`/stubs/${challenge.id}-v${variantIndex}.py`} download>
              Download starter file
            </a>
          </p>
        </section>

        <section className="panel challenge-workbench">
          <h2>Workbench</h2>
          <p className="field-hint">
            Tab indents inside the editor. To move to the buttons below with the keyboard, press Ctrl+M first
            (Control and M together), then Tab.
          </p>
          <CodeEditor
            value={code}
            height="320px"
            onChange={handleCodeChange}
            highContrast={progress.settings.highContrastEditor}
          />
          <div className="form-actions" style={{ marginTop: 'var(--space-3)' }}>
            <button type="button" className="button--primary" onClick={handleRun} disabled={running}>
              Run
            </button>
            {testsCheckpoints.length > 0 && (
              <button type="button" onClick={handleCheck} disabled={running}>
                Check my code
              </button>
            )}
            <button type="button" className="button--secondary" onClick={handleReset} disabled={running}>
              Reset to starter
            </button>
            <label className="button button--secondary file-input-label">
              Load a .py file
              <input
                type="file"
                accept=".py"
                onChange={handleLoadFile}
                className="visually-hidden"
              />
            </label>
            <button type="button" className="button--secondary" onClick={handlePasteFromClipboard}>
              Paste from clipboard
            </button>
          </div>

          <h3>Console</h3>
          <pre className="console" aria-live="polite">
            {consoleOutput.stdout}
            {consoleOutput.stderr && `\n${consoleOutput.stderr}`}
            {consoleOutput.error && `\n${consoleOutput.error}`}
          </pre>

          {testsCheckpoints.map((checkpoint) => {
            const result = checkpointResults[checkpoint.id]
            if (!result) return null
            return (
              <div key={checkpoint.id}>
                <h3>
                  Checkpoint results: <code>{checkpoint.functionName}</code>
                </h3>
                <ul className="status-list">
                  {result.cases.map((caseResult) => (
                    <li key={caseResult.index} className={caseResult.passed ? 'status-ok' : 'status-fail'}>
                      <span className="visually-hidden">{caseResult.passed ? 'Passed. ' : 'Failed. '}</span>
                      Case {caseResult.index + 1}
                      {caseResult.actual !== null && caseResult.actual !== undefined && (
                        <>
                          {' '}
                          &mdash; got <code>{JSON.stringify(caseResult.actual)}</code>
                        </>
                      )}
                      {caseResult.error && <> &mdash; {caseResult.error}</>}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}

          {flagCheckpoint && (
            <form onSubmit={handleSubmitFlag}>
              <div className="field">
                <label htmlFor="flag-answer">Your answer to submit</label>
                <p id="flag-help" className="field-hint">
                  {flagCheckpoint.prompt || 'Type the answer the brief asks for.'}
                  {flagCheckpoint.example && <> {flagCheckpoint.example}</>}
                </p>
                <input
                  id="flag-answer"
                  type="text"
                  aria-describedby="flag-help"
                  autoComplete="off"
                  value={flagAnswer}
                  onChange={(event) => setFlagAnswer(event.target.value)}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="button--secondary" onClick={handleUseLastLine}>
                  Use last line of output
                </button>
                <button type="submit" disabled={now < cooldownUntil}>
                  {now < cooldownUntil ? `Wait ${cooldownSecondsLeft}s` : 'Submit answer'}
                </button>
              </div>
              {flagMessage && (
                <p role="status" className={flagMessage.ok ? 'status-ok' : 'status-fail'}>
                  {flagMessage.text}
                </p>
              )}
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
