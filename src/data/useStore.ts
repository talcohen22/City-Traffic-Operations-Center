import { useEffect, useReducer, useRef, useState } from 'react'
import { dispatchError } from '../domain/dispatch'
import { newId } from '../domain/id'
import { addReport } from '../domain/merge'
import { describeChange } from '../domain/notices'
import { reducer } from '../domain/reducer'
import type { Report } from '../types'
import { loadState, parseState, saveState, STORAGE_KEY } from './storage'

export function useStore(onRemoteChange: (message: string) => void) {
  const [initial] = useState(() => loadState(Date.now()))
  const [state, dispatch] = useReducer(reducer, initial.state)
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef(state)

  useEffect(() => {
    latest.current = state
    setSaveFailed(!saveState(state))
  }, [state])

  // Live updates from other tabs of the same browser.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      const next = parseState(e.newValue)
      if (!next) return
      const message = describeChange(latest.current, next)
      latest.current = next
      dispatch({ kind: 'sync', state: next })
      if (message) onRemoteChange(message)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [onRemoteChange])

  return {
    state,
    warning: saveFailed ? 'Could not save. Recent changes will be lost if you close this page.' : initial.warning,
    report(input: Omit<Report, 'id' | 'at'>) {
      const report: Report = { ...input, id: newId(), at: Date.now() }
      const { merged, incident } = addReport(state.incidents, report)
      dispatch({ kind: 'report', report })
      return { merged, incident }
    },
    acknowledge: (incidentId: string) => dispatch({ kind: 'acknowledge', incidentId, at: Date.now() }),
    resolve: (incidentId: string) => dispatch({ kind: 'resolve', incidentId, at: Date.now() }),
    /** Returns an error message when the assignment is not allowed. */
    assign(incidentId: string, technicianId: string) {
      const at = Date.now()
      const error = dispatchError(state, incidentId, technicianId, at)
      if (!error) dispatch({ kind: 'dispatch', jobId: newId(), incidentId, technicianId, at })
      return error
    },
    advance: (jobId: string, note?: string) => dispatch({ kind: 'advance', jobId, note, at: Date.now() }),
  }
}

export type Store = ReturnType<typeof useStore>

/** Current time, refreshed so ages and waiting points stay accurate. */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  // A report added since the last tick must not look like it is from the future.
  return Math.max(now, Date.now())
}

/** The part of the URL after "#/", split on "/". */
export function useHashRoute(): string[] {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash.replace(/^#\/?/, '').split('/')
}
