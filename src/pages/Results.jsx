import { useState } from 'react'
import { siteConfig } from '../config'
import { challenges } from '../data/challenges'
import { closingLineFor } from '../pdf/closingLines'
import { buildPayload, buildQrDataUri, encodeVerificationCode } from '../pdf/verification'
import { pointsForChallenge, totalPoints } from '../scoring/points'
import { rankFor } from '../scoring/ranks'
import { useProgress, useProgressDispatch } from '../state/ProgressContext'

/**
 * Results page (DESIGN.md 4.5): rank, points, a breakdown table, PDF
 * download (lazy-loaded, DESIGN.md 8.1), and export/import as the
 * safety net for localStorage (DESIGN.md 7.3).
 */
export default function Results() {
  const progress = useProgress()
  const dispatch = useProgressDispatch()
  const [generating, setGenerating] = useState(false)
  const [includeAppendix, setIncludeAppendix] = useState(true)

  const { core, total } = totalPoints(challenges, progress.challenges, siteConfig.hintPenaltyPct)
  const { title: rankTitle, percent } = rankFor(core, siteConfig.coreMaxPoints, siteConfig.rankThresholdsPct)

  const rows = challenges.map((challenge) => {
    const challengeProgress = progress.challenges[challenge.id]
    return {
      id: challenge.id,
      title: challenge.title,
      tier: challenge.tier,
      status: challengeProgress?.status ?? 'unseen',
      checkpointsPassed: challengeProgress?.passedCheckpoints.length ?? 0,
      checkpointsTotal: challenge.checkpointMeta.length,
      hintsUsed: challengeProgress?.hintsUsed ?? 0,
      wrongAttempts: challengeProgress?.wrongAttempts ?? 0,
      activeSeconds: challengeProgress?.activeSeconds ?? 0,
      points: challengeProgress ? pointsForChallenge(challenge, challengeProgress, siteConfig.hintPenaltyPct) : 0,
    }
  })

  const coreTotal = challenges.filter((c) => c.tier !== 'bonus').length
  const bonusTotal = challenges.filter((c) => c.tier === 'bonus').length
  const coreSolved = rows.filter((r) => r.status === 'solved' && challenges.find((c) => c.id === r.id)?.tier !== 'bonus').length
  const bonusSolved = rows.filter((r) => r.status === 'solved' && challenges.find((c) => c.id === r.id)?.tier === 'bonus').length
  const totalHints = rows.reduce((sum, r) => sum + r.hintsUsed, 0)
  const totalActiveSeconds = rows.reduce((sum, r) => sum + r.activeSeconds, 0)

  async function handleDownloadPdf() {
    setGenerating(true)
    try {
      const generatedAt = Date.now()
      const sessionSeconds = progress.student
        ? Math.max(0, Math.floor((generatedAt - progress.student.startedAt) / 1000))
        : 0

      const [{ pdf }, { default: ResultsDocument }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('../pdf/ResultsDocument'),
      ])

      const payload = buildPayload(progress, challenges, siteConfig.hintPenaltyPct, generatedAt)
      const verificationCode = await encodeVerificationCode(payload, siteConfig.salt)
      const verifyUrl = `${siteConfig.siteUrl}/verify#${verificationCode}`
      const qrDataUri = buildQrDataUri(verifyUrl)

      const appendixEntries = challenges
        .map((challenge) => ({ challenge, challengeProgress: progress.challenges[challenge.id] }))
        .filter(({ challengeProgress }) => challengeProgress?.status === 'solved' || challengeProgress?.status === 'partial')
        .map(({ challenge, challengeProgress }) => ({
          id: challenge.id,
          title: challenge.title,
          code: challengeProgress.code || '(no code submitted)',
        }))

      const doc = (
        <ResultsDocument
          student={progress.student ?? { name: 'Unknown', group: '' }}
          generatedAt={generatedAt}
          sessionSeconds={sessionSeconds}
          rankTitle={rankTitle}
          totalPoints={total}
          percent={percent}
          coreSolved={coreSolved}
          coreTotal={coreTotal}
          bonusSolved={bonusSolved}
          bonusTotal={bonusTotal}
          totalHints={totalHints}
          totalActiveSeconds={totalActiveSeconds}
          closingLine={closingLineFor(rankTitle, total)}
          rows={rows}
          includeAppendix={includeAppendix}
          appendixEntries={appendixEntries}
          verificationCode={verificationCode}
          verifyUrl={verifyUrl}
          qrDataUri={qrDataUri}
        />
      )
      const blob = await pdf(doc).toBlob()
      const url = URL.createObjectURL(blob)
      const safeName = (progress.student?.name ?? 'student').replace(/[^a-zA-Z0-9-]+/g, '-')
      const link = document.createElement('a')
      link.href = url
      link.download = `Christmas-Challenge-Results-${safeName}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } finally {
      setGenerating(false)
    }
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'operation-permafrost-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result)
        if (imported.version !== 1 || typeof imported.challenges !== 'object') {
          window.alert('That file does not look like a valid progress export.')
          return
        }
        dispatch({ type: 'IMPORT_PROGRESS', progress: imported })
      } catch {
        window.alert('That file could not be read as progress JSON.')
      }
    }
    reader.readAsText(file)
  }

  function handleResetAll() {
    if (!window.confirm('Reset all progress? This cannot be undone.')) return
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="page">
      <section className="panel">
        <h1>Results</h1>
        {progress.student ? (
          <>
            <p>
              {progress.student.name}
              {progress.student.group && ` (${progress.student.group})`}
            </p>
            <h2>{rankTitle}</h2>
            <p>
              {total} points &middot; {percent.toFixed(0)}% of core maximum
            </p>
          </>
        ) : (
          <p>No student started yet.</p>
        )}
      </section>

      <section className="panel" style={{ marginTop: 'var(--space-6)' }}>
        <h2>Breakdown</h2>
        <table className="results-table">
          <thead>
            <tr>
              <th>Challenge</th>
              <th>Tier</th>
              <th>Status</th>
              <th>Checkpoints</th>
              <th>Hints</th>
              <th>Wrong</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.title}</td>
                <td>{row.tier}</td>
                <td>{row.status}</td>
                <td>
                  {row.checkpointsPassed}/{row.checkpointsTotal}
                </td>
                <td>{row.hintsUsed}</td>
                <td>{row.wrongAttempts}</td>
                <td>{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel" style={{ marginTop: 'var(--space-6)' }}>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={includeAppendix}
              onChange={(event) => setIncludeAppendix(event.target.checked)}
            />{' '}
            Include my submitted code as appendix pages in the PDF
          </label>
        </div>
        <div className="form-actions">
          <button
            type="button"
            className="button--primary"
            onClick={handleDownloadPdf}
            disabled={generating || !progress.student}
          >
            {generating ? 'Building PDF…' : 'Download results PDF'}
          </button>
          <button type="button" onClick={handleExport}>
            Export progress
          </button>
          <label className="button button--secondary file-input-label">
            Import progress
            <input type="file" accept="application/json" onChange={handleImport} />
          </label>
          <button type="button" className="button--danger" onClick={handleResetAll}>
            Reset everything
          </button>
        </div>
      </section>
    </div>
  )
}
