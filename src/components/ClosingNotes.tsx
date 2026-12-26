import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { ago } from '../domain/labels'
import type { AppState } from '../types'

/** Notes sent with "Problem fixed": their alerts have left the queue. */
export function ClosingNotes({ state, now }: { state: AppState; now: number }) {
  const fixed = state.jobs
    .filter((j) => j.status === 'fixed' && j.note)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 3)
  if (fixed.length === 0) return null
  return (
    <Card component="section" aria-label="Technician closing notes">
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          Technician closing notes
        </Typography>
        {fixed.map((job) => (
          <Typography key={job.id} variant="body2" sx={{ overflowWrap: 'anywhere' }}>
            <strong>
              {state.technicians.find((t) => t.id === job.technicianId)?.name} ·{' '}
              {state.incidents.find((i) => i.id === job.incidentId)?.intersectionId} · {ago(job.updatedAt, now)}:
            </strong>{' '}
            {job.note}
          </Typography>
        ))}
      </CardContent>
    </Card>
  )
}
