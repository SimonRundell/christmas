import { Document, Image, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'

const STATUS_LABELS = {
  solved: 'Solved',
  partial: 'Partial',
  open: 'Started',
  unseen: 'Not attempted',
}

const styles = StyleSheet.create({
  // TODO: swap Helvetica/Courier for the self-hosted OFL fonts (Fira
  // Sans body, Mountains of Christmas headings) once public/fonts/
  // exists and the fonts are registered with Font.register. Courier
  // stays for code either way (DESIGN.md 9.1).
  page: { padding: 32, fontSize: 11, fontFamily: 'Helvetica' },
  banner: {
    backgroundColor: '#0B1F3A',
    color: '#F7FAFC',
    padding: 16,
    marginBottom: 16,
    borderRadius: 4,
  },
  bannerTitle: { fontSize: 22, fontWeight: 700 },
  bannerSubtitle: { fontSize: 11, marginTop: 2, color: '#F2B544' },
  h1: { fontSize: 20, marginBottom: 4 },
  h2: { fontSize: 14, marginTop: 16, marginBottom: 8 },
  rankBlock: {
    backgroundColor: '#FFF8E7',
    color: '#1B2433',
    padding: 12,
    borderRadius: 4,
    marginBottom: 8,
  },
  rankTitle: { fontSize: 18, fontWeight: 700 },
  summaryLine: { marginTop: 8, marginBottom: 8 },
  closingLine: { marginTop: 16, fontStyle: 'italic' },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#cccccc', paddingVertical: 4 },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#333333',
    paddingVertical: 4,
    fontWeight: 700,
  },
  cell: { flex: 1 },
  statusSolved: { color: '#1F7A4D' },
  statusPartial: { color: '#8a6a00' },
  statusOther: { color: '#555555' },
  codeTitle: { fontSize: 13, fontWeight: 700, marginBottom: 6 },
  codeBlock: { fontFamily: 'Courier', fontSize: 9, lineHeight: 1.3 },
  footer: { position: 'absolute', bottom: 24, left: 32, right: 32, borderTopWidth: 1, borderTopColor: '#cccccc', paddingTop: 8 },
  footerRow: { flexDirection: 'row', alignItems: 'center' },
  verificationCode: { fontFamily: 'Courier', fontSize: 8, flex: 1, marginRight: 8 },
  qrImage: { width: 56, height: 56 },
})

/**
 * Status text + a colour, so solved/partial/not-attempted never relies
 * on colour alone (DESIGN.md 8.2, accessibility basics).
 * @param {string} status
 */
function statusStyle(status) {
  if (status === 'solved') return styles.statusSolved
  if (status === 'partial') return styles.statusPartial
  return styles.statusOther
}

/**
 * Results PDF (DESIGN.md 8.1, 8.2, 8.3): rank/points summary and
 * breakdown table, an appendix of submitted code per attempted
 * challenge, and a verification-code footer with a QR link.
 *
 * The header banner is a plain styled block until the Canva artwork
 * is wired in (DESIGN.md 9.2's "use clean placeholder shapes" review
 * step) - it is not a missing feature, just a pending asset swap.
 *
 * @param {{
 *   student: {name: string, group: string},
 *   generatedAt: number,
 *   sessionSeconds: number,
 *   rankTitle: string,
 *   totalPoints: number,
 *   percent: number,
 *   coreSolved: number,
 *   coreTotal: number,
 *   bonusSolved: number,
 *   bonusTotal: number,
 *   totalHints: number,
 *   totalActiveSeconds: number,
 *   closingLine: string,
 *   rows: {id: string, title: string, tier: string, status: string, checkpointsPassed: number, checkpointsTotal: number, hintsUsed: number, wrongAttempts: number, activeSeconds: number, points: number}[],
 *   includeAppendix: boolean,
 *   appendixEntries: {id: string, title: string, code: string}[],
 *   verificationCode: string,
 *   verifyUrl: string,
 *   qrDataUri: string,
 * }} props
 */
export default function ResultsDocument({
  student,
  generatedAt,
  sessionSeconds,
  rankTitle,
  totalPoints,
  percent,
  coreSolved,
  coreTotal,
  bonusSolved,
  bonusTotal,
  totalHints,
  totalActiveSeconds,
  closingLine,
  rows,
  includeAppendix,
  appendixEntries,
  verificationCode,
  verifyUrl,
  qrDataUri,
}) {
  return (
    <Document title="Operation Permafrost: Results" subject={verificationCode} keywords={verificationCode}>
      <Page size="A4" style={styles.page}>
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Operation Permafrost</Text>
          <Text style={styles.bannerSubtitle}>The North Pole IT Emergency &mdash; Results</Text>
        </View>

        <Text>
          {student.name}
          {student.group ? ` (${student.group})` : ''}
        </Text>
        <Text>Generated: {new Date(generatedAt).toLocaleString('en-GB')}</Text>
        <Text>Session length: {formatDuration(sessionSeconds)}</Text>

        <View style={styles.rankBlock}>
          <Text style={styles.rankTitle}>{rankTitle}</Text>
          <Text>
            {totalPoints} points &middot; {percent.toFixed(0)}% of core maximum
          </Text>
        </View>

        <Text style={styles.summaryLine}>
          {coreSolved} of {coreTotal} core challenges solved &middot; {bonusSolved} of {bonusTotal} bonus solved
          &middot; {totalHints} hint{totalHints === 1 ? '' : 's'} used &middot; {formatDuration(totalActiveSeconds)}{' '}
          active time
        </Text>

        <Text style={styles.h2}>Breakdown</Text>
        <View style={styles.headerRow}>
          <Text style={styles.cell}>Challenge</Text>
          <Text style={styles.cell}>Tier</Text>
          <Text style={styles.cell}>Status</Text>
          <Text style={styles.cell}>Checkpoints</Text>
          <Text style={styles.cell}>Hints</Text>
          <Text style={styles.cell}>Wrong</Text>
          <Text style={styles.cell}>Active</Text>
          <Text style={styles.cell}>Points</Text>
        </View>
        {rows.map((row) => (
          <View style={styles.row} key={row.id}>
            <Text style={styles.cell}>{row.title}</Text>
            <Text style={styles.cell}>{row.tier}</Text>
            <Text style={[styles.cell, statusStyle(row.status)]}>{STATUS_LABELS[row.status] ?? row.status}</Text>
            <Text style={styles.cell}>
              {row.checkpointsPassed}/{row.checkpointsTotal}
            </Text>
            <Text style={styles.cell}>{row.hintsUsed}</Text>
            <Text style={styles.cell}>{row.wrongAttempts}</Text>
            <Text style={styles.cell}>{formatDuration(row.activeSeconds)}</Text>
            <Text style={styles.cell}>{row.points}</Text>
          </View>
        ))}

        <Text style={styles.closingLine}>{closingLine}</Text>

        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <Text style={styles.verificationCode}>
              Verification code: {verificationCode}
              {'\n'}
              <Link src={verifyUrl}>{verifyUrl}</Link>
            </Text>
            {qrDataUri && <Image style={styles.qrImage} src={qrDataUri} />}
          </View>
        </View>
      </Page>

      {includeAppendix &&
        appendixEntries.map((entry) => (
          <Page size="A4" style={styles.page} key={entry.id}>
            <Text style={styles.codeTitle}>{entry.title}</Text>
            <Text style={styles.codeBlock}>{entry.code}</Text>
          </Page>
        ))}
    </Document>
  )
}

/** @param {number} totalSeconds @returns {string} e.g. "1h 24m" or "6m" */
function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (hours > 0) return `${hours}h ${remainingMinutes}m`
  return `${remainingMinutes}m`
}
