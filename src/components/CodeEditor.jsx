import { loader } from '@monaco-editor/react'
import Editor from '@monaco-editor/react'
import * as monaco from 'monaco-editor/editor/editor.api'
import 'monaco-editor/languages/definitions/python/register'
import editorWorker from 'monaco-editor/editor/editor.worker?worker'

// Bundle Monaco locally instead of loading it from a CDN, so the editor
// works on locked-down college networks. Python only needs the base
// editor worker (no language service).
self.MonacoEnvironment = {
  getWorker: () => new editorWorker(),
}
loader.config({ monaco })

/**
 * Monaco-based Python code editor.
 *
 * @param {object} props
 * @param {string} props.value - Current code.
 * @param {(value: string) => void} props.onChange - Called with the new code on every edit.
 * @param {boolean} [props.highContrast] - Use the black/white high-contrast theme.
 * @param {string} [props.height] - CSS height of the editor.
 * @returns {JSX.Element}
 */
export default function CodeEditor({ value, onChange, highContrast = false, height = '320px' }) {
  return (
    <div className="code-editor">
      <Editor
        value={value}
        height={height}
        language="python"
        theme={highContrast ? 'hc-black' : 'vs'}
        onChange={(next) => onChange(next ?? '')}
        loading={<p className="field-hint">Loading editor...</p>}
        options={{
          ariaLabel: 'Python code editor',
          minimap: { enabled: false },
          fontFamily: "'Courier New', monospace",
          fontSize: 14,
          tabSize: 4,
          insertSpaces: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'on',
          accessibilitySupport: 'auto',
        }}
      />
    </div>
  )
}
