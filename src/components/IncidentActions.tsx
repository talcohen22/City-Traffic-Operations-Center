import Button from '@mui/material/Button'
import type { Incident } from '../types'

export interface AlertHandlers {
  onAcknowledge: (incidentId: string) => void
  onDispatch: (incidentId: string) => void
  onResolve: (incidentId: string) => void
}

export function IncidentActions({
  incident,
  crew,
  onAcknowledge,
  onDispatch,
  onResolve,
}: AlertHandlers & { incident: Incident; crew?: string }) {
  return (
    <>
      {!crew && (
        <Button variant="contained" color="secondary" onClick={() => onDispatch(incident.id)}>
          Dispatch
        </Button>
      )}
      {incident.status === 'open' && (
        <Button variant="contained" onClick={() => onAcknowledge(incident.id)}>
          Acknowledge
        </Button>
      )}
      <Button variant="outlined" color="success" onClick={() => onResolve(incident.id)}>
        Resolve
      </Button>
    </>
  )
}
