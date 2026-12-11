import { useProgress, useProgressDispatch } from '../state/ProgressContext'

const FONT_STEPS = [
  { value: 1, label: 'Small' },
  { value: 1.15, label: 'Normal' },
  { value: 1.3, label: 'Large' },
]

/**
 * Persistent accessibility controls (DESIGN.md 10): a font size
 * control in three steps, a high-contrast editor theme option, and
 * the snowfall toggle (DESIGN.md 9.1). Lives in the nav so it is
 * reachable from every page.
 */
export default function SettingsPanel() {
  const progress = useProgress()
  const dispatch = useProgressDispatch()
  const { snow, fontScale, highContrastEditor } = progress.settings

  function setSettings(partial) {
    dispatch({ type: 'SET_SETTINGS', settings: partial })
  }

  return (
    <details className="settings-panel">
      <summary>Settings</summary>
      <div className="settings-panel__body">
        <fieldset>
          <legend>Text size</legend>
          {FONT_STEPS.map((step) => (
            <label key={step.value} className="settings-panel__option">
              <input
                type="radio"
                name="font-scale"
                value={step.value}
                checked={fontScale === step.value}
                onChange={() => setSettings({ fontScale: step.value })}
              />{' '}
              {step.label}
            </label>
          ))}
        </fieldset>

        <label className="settings-panel__option">
          <input
            type="checkbox"
            checked={highContrastEditor ?? false}
            onChange={(event) => setSettings({ highContrastEditor: event.target.checked })}
          />{' '}
          High-contrast code editor
        </label>

        <label className="settings-panel__option">
          <input type="checkbox" checked={snow} onChange={(event) => setSettings({ snow: event.target.checked })} />{' '}
          Snowfall
        </label>
      </div>
    </details>
  )
}
