import { createContext, useContext, useEffect, useReducer } from 'react'
import { SCHEMA_VERSION, debounce, loadProgress, saveProgress } from './persistence'

/**
 * @typedef {Object} ChallengeProgress
 * @property {'unseen'|'open'|'partial'|'solved'} status
 * @property {string[]} passedCheckpoints
 * @property {number} hintsUsed
 * @property {number} attempts
 * @property {number} wrongAttempts
 * @property {number} activeSeconds
 * @property {string} code
 * @property {number|null} firstOpenedAt
 * @property {number|null} solvedAt
 */

/**
 * @typedef {Object} Progress
 * @property {number} version
 * @property {{name: string, group: string, startedAt: number}|null} student
 * @property {number|null} variant
 * @property {Object<string, ChallengeProgress>} challenges
 * @property {{snow: boolean, fontScale: number, highContrastEditor: boolean}} settings
 */

/** @type {Progress} */
const emptyProgress = {
  version: SCHEMA_VERSION,
  student: null,
  variant: null,
  challenges: {},
  settings: { snow: true, fontScale: 1, highContrastEditor: false },
}

/** @returns {ChallengeProgress} a fresh per-challenge progress record. */
function emptyChallengeProgress() {
  return {
    status: 'unseen',
    passedCheckpoints: [],
    hintsUsed: 0,
    attempts: 0,
    wrongAttempts: 0,
    activeSeconds: 0,
    code: '',
    firstOpenedAt: null,
    solvedAt: null,
  }
}

/**
 * @param {Progress} state
 * @param {string} id challenge id
 * @returns {ChallengeProgress}
 */
function getChallenge(state, id) {
  return state.challenges[id] ?? emptyChallengeProgress()
}

/**
 * @param {Progress} state
 * @param {{type: string, [key: string]: any}} action
 * @returns {Progress}
 */
function progressReducer(state, action) {
  switch (action.type) {
    case 'START_STUDENT':
      return {
        ...state,
        student: { name: action.name, group: action.group, startedAt: Date.now() },
        variant: action.variant,
      }

    case 'RESET':
      return { ...emptyProgress }

    case 'OPEN_CHALLENGE': {
      const existing = getChallenge(state, action.id)
      if (existing.firstOpenedAt) return state
      return {
        ...state,
        challenges: {
          ...state.challenges,
          [action.id]: { ...existing, status: existing.status === 'unseen' ? 'open' : existing.status, firstOpenedAt: Date.now() },
        },
      }
    }

    case 'SET_CODE': {
      const existing = getChallenge(state, action.id)
      return {
        ...state,
        challenges: { ...state.challenges, [action.id]: { ...existing, code: action.code } },
      }
    }

    case 'USE_HINT': {
      const existing = getChallenge(state, action.id)
      if (existing.hintsUsed >= 3) return state
      return {
        ...state,
        challenges: { ...state.challenges, [action.id]: { ...existing, hintsUsed: existing.hintsUsed + 1 } },
      }
    }

    case 'RECORD_ATTEMPT': {
      const existing = getChallenge(state, action.id)
      return {
        ...state,
        challenges: {
          ...state.challenges,
          [action.id]: {
            ...existing,
            attempts: existing.attempts + 1,
            wrongAttempts: existing.wrongAttempts + (action.correct ? 0 : 1),
          },
        },
      }
    }

    case 'PASS_CHECKPOINT': {
      const existing = getChallenge(state, action.id)
      if (existing.passedCheckpoints.includes(action.checkpointId)) return state
      const passedCheckpoints = [...existing.passedCheckpoints, action.checkpointId]
      const solved = action.allCheckpointIds.every((cpId) => passedCheckpoints.includes(cpId))
      return {
        ...state,
        challenges: {
          ...state.challenges,
          [action.id]: {
            ...existing,
            passedCheckpoints,
            status: solved ? 'solved' : 'partial',
            solvedAt: solved ? Date.now() : existing.solvedAt,
          },
        },
      }
    }

    case 'ADD_ACTIVE_SECONDS': {
      const existing = getChallenge(state, action.id)
      return {
        ...state,
        challenges: {
          ...state.challenges,
          [action.id]: { ...existing, activeSeconds: existing.activeSeconds + action.seconds },
        },
      }
    }

    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } }

    case 'IMPORT_PROGRESS':
      return action.progress

    default:
      return state
  }
}

const ProgressStateContext = createContext(null)
const ProgressDispatchContext = createContext(null)

const debouncedSave = debounce(saveProgress, 500)

/**
 * Provides Progress state and its dispatch to the app, persisting to
 * localStorage on every change (DESIGN.md 7.3).
 * @param {{children: import('react').ReactNode}} props
 */
export function ProgressProvider({ children }) {
  const [state, dispatch] = useReducer(progressReducer, undefined, () => loadProgress() ?? emptyProgress)

  useEffect(() => {
    debouncedSave(state)
  }, [state])

  return (
    <ProgressStateContext.Provider value={state}>
      <ProgressDispatchContext.Provider value={dispatch}>{children}</ProgressDispatchContext.Provider>
    </ProgressStateContext.Provider>
  )
}

/** @returns {Progress} */
export function useProgress() {
  const ctx = useContext(ProgressStateContext)
  if (ctx === null) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}

/** @returns {(action: {type: string, [key: string]: any}) => void} */
export function useProgressDispatch() {
  const ctx = useContext(ProgressDispatchContext)
  if (ctx === null) throw new Error('useProgressDispatch must be used inside ProgressProvider')
  return ctx
}

/** @returns {Progress} a fresh, empty progress object; exported for import validation. */
export function freshProgress() {
  return { ...emptyProgress, challenges: {}, settings: { ...emptyProgress.settings } }
}

export { emptyProgress }
