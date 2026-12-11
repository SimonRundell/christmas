import { Suspense, lazy, useEffect } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import CMFloatAd from './cmFloatAd'
import Snowfall from './components/Snowfall'
import SettingsPanel from './components/SettingsPanel'
import About from './pages/About'
import Hub from './pages/Hub'
import Results from './pages/Results'
import Start from './pages/Start'
import Verify from './pages/Verify'
import { useProgress } from './state/ProgressContext'

// Code-split: the CodeMirror editor and the Pyodide worker are only
// needed on this one route (DESIGN.md 10, performance).
const Challenge = lazy(() => import('./pages/Challenge'))

/**
 * App shell: skip link, top nav, settings and the route table
 * (DESIGN.md 4.1). Applies the font-size setting to the document root
 * so every rem-based size in index.css scales with it.
 */
function App() {
  const progress = useProgress()

  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * progress.settings.fontScale}px`
  }, [progress.settings.fontScale])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Snowfall enabled={progress.settings.snow} />
      <nav aria-label="Main" style={{ padding: 'var(--space-4) var(--space-6)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <NavLink to="/" end>
            Start
          </NavLink>
          {' · '}
          <NavLink to="/challenges">Challenges</NavLink>
          {' · '}
          <NavLink to="/results">Results</NavLink>
          {' · '}
          <NavLink to="/about">About</NavLink>
        </div>
        <SettingsPanel />
      </nav>
      <main id="main-content">
        <Suspense fallback={<div className="page">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/challenges" element={<Hub />} />
            <Route path="/challenge/:id" element={<Challenge />} />
            <Route path="/results" element={<Results />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </Suspense>
      </main>
      <CMFloatAd />
    </div>
  )
}

export default App
