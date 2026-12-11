import { useMemo } from 'react'

const FLAKE_COUNT = 40

/**
 * Light CSS-only snowfall (DESIGN.md 9.1): at most ~40 flakes, behind
 * the Start and Hub pages only, with a visible toggle
 * (components/SettingsPanel.jsx). `prefers-reduced-motion` zeroes the
 * animation globally (index.css), so this still renders its flakes as
 * static dots rather than disappearing outright.
 * @param {{enabled: boolean}} props
 */
export default function Snowfall({ enabled }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 12,
        duration: 8 + Math.random() * 8,
        size: 3 + Math.random() * 4,
      })),
    [],
  )

  if (!enabled) return null

  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowfall__flake"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
