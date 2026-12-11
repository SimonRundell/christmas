import { zipSync } from 'fflate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { challenges } from '../data/challenges'
import { siteConfig } from '../config'
import { pointsForChallenge, totalPoints } from '../scoring/points'
import { rankFor } from '../scoring/ranks'
import { useProgress } from '../state/ProgressContext'

const TIER_LABELS = { easy: 'The Workshop Floor', medium: 'The Sorting Office', hard: 'Control Tower', bonus: "Permafrost's Vault" }
const TIER_ORDER = ['easy', 'medium', 'hard', 'bonus']

/** @param {number} totalSeconds @returns {string} e.g. "12:04" */
function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/**
 * Challenge hub (DESIGN.md 4.3): header strip with live points, rank
 * and a session clock, then challenge cards grouped by tier, plus a
 * zip download of every starter file for IDE users.
 */
export default function Hub() {
  const progress = useProgress()
  const [zipping, setZipping] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  useEffect(() => {
    if (!progress.student) return
    const tick = () => setElapsedSeconds(Math.max(0, Math.floor((Date.now() - progress.student.startedAt) / 1000)))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [progress.student])

  const { core, total } = totalPoints(challenges, progress.challenges, siteConfig.hintPenaltyPct)
  const { title: rankTitle, percent } = rankFor(core, siteConfig.coreMaxPoints, siteConfig.rankThresholdsPct)

  const sessionSeconds = siteConfig.sessionMinutes * 60
  const secondsLeft = sessionSeconds - elapsedSeconds
  const variantIndex = progress.variant ?? 0

  async function handleDownloadZip() {
    setZipping(true)
    try {
      const entries = await Promise.all(
        challenges.map(async (challenge) => {
          const response = await fetch(`/stubs/${challenge.id}-v${variantIndex}.py`)
          const buffer = await response.arrayBuffer()
          return [`${challenge.id}.py`, new Uint8Array(buffer)]
        }),
      )
      const zipped = zipSync(Object.fromEntries(entries))
      const blob = new Blob([zipped], { type: 'application/zip' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'operation-permafrost-starters.zip'
      link.click()
      URL.revokeObjectURL(url)
    } finally {
      setZipping(false)
    }
  }

  return (
    <div className="page">
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h1>The Workshop Hub</h1>
        {progress.student ? (
          <>
            <p>
              {progress.student.name}
              {progress.student.group && ` · ${progress.student.group}`} &middot; {total} points &middot;{' '}
              {rankTitle} ({percent.toFixed(0)}% of core)
            </p>
            <p>
              Session time: {formatClock(elapsedSeconds)}
              {secondsLeft >= 0 ? ` · ${formatClock(secondsLeft)} left` : ''}
            </p>
            {secondsLeft < 0 && (
              <p role="status" className="status-fail">
                Time is up: download your PDF from the <Link to="/results">Results page</Link>.
              </p>
            )}
            <button type="button" onClick={handleDownloadZip} disabled={zipping}>
              {zipping ? 'Zipping…' : 'Download all starter files (.zip)'}
            </button>
          </>
        ) : (
          <p>
            No student started yet. <Link to="/">Go back to the start page.</Link>
          </p>
        )}
      </section>

      {challenges.length === 0 && (
        <section className="panel panel--reading">
          <p>No challenges have been built yet. Run <code>npm run build:challenges</code>.</p>
        </section>
      )}

      {TIER_ORDER.map((tier) => {
        const tierChallenges = challenges.filter((challenge) => challenge.tier === tier)
        if (tierChallenges.length === 0) return null
        return (
          <section key={tier} style={{ marginBottom: 'var(--space-8)' }}>
            <h2>{TIER_LABELS[tier]}</h2>
            <div className="card-grid">
              {tierChallenges.map((challenge) => {
                const challengeProgress = progress.challenges[challenge.id]
                const points = challengeProgress
                  ? pointsForChallenge(challenge, challengeProgress, siteConfig.hintPenaltyPct)
                  : 0
                const status = challengeProgress?.status ?? 'unseen'
                return (
                  <Link key={challenge.id} to={`/challenge/${challenge.id}`} className="card">
                    <span className={`tier-badge tier-badge--${challenge.tier}`}>{challenge.tier}</span>
                    <h3>{challenge.title}</h3>
                    <p className="field-hint">
                      {challenge.topics.join(', ')} &middot; ~{challenge.estMinutes} min
                    </p>
                    <p>
                      {points} / {challenge.basePoints} points &middot; {status}
                    </p>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
