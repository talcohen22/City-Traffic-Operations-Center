import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { INTERSECTIONS } from '../data/seed'
import type { Store } from '../data/useStore'
import { isActiveJob, isOnShift, shiftLabel } from '../domain/dispatch'
import { JOB_LABEL, TYPE_LABEL } from '../domain/labels'
import { NEXT_STATUS } from '../domain/reducer'
import { NOTE_MAX } from '../domain/validate'
import type { Job, JobStatus } from '../types'

const STEPS: JobStatus[] = ['assigned', 'en_route', 'on_site', 'fixed']
const BUTTON: Partial<Record<JobStatus, string>> = {
  assigned: 'I am on my way',
  en_route: 'I have arrived',
  on_site: 'Problem fixed',
}

interface Props {
  store: Store
  technicianId?: string
  now: number
  notify: (message: string) => void
}

export function TechnicianView({ store, technicianId, now, notify }: Props) {
  const { technicians, jobs, incidents } = store.state
  const tech = technicians.find((t) => t.id === technicianId)
  const mine = jobs.filter((j) => j.technicianId === tech?.id)
  const active = mine.find(isActiveJob)
  const last = [...mine].sort((a, b) => b.updatedAt - a.updatedAt)[0]
  const place = (job: Job) => {
    const incident = incidents.find((i) => i.id === job.incidentId)
    const intersection = INTERSECTIONS.find((x) => x.id === incident?.intersectionId)
    return incident && intersection
      ? `${TYPE_LABEL[incident.type]} at ${intersection.name} (${intersection.id})`
      : 'Unknown alert'
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto', display: 'grid', gap: 2 }}>
      <TextField
        select
        label="I am"
        value={tech?.id ?? ''}
        onChange={(e) => (window.location.hash = `/tech/${e.target.value}`)}
        sx={{ bgcolor: 'background.paper' }}
      >
        {technicians.map((t) => (
          <MenuItem key={t.id} value={t.id}>
            {t.name}
          </MenuItem>
        ))}
      </TextField>

      {!tech ? (
        <Alert severity="info">Choose your name to see your job.</Alert>
      ) : (
        <>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Chip
              color={isOnShift(tech, now) ? 'success' : 'default'}
              label={`${isOnShift(tech, now) ? 'On shift' : 'Off shift'} · ${shiftLabel(tech)}`}
            />
            {tech.skills.map((s) => (
              <Chip key={s} variant="outlined" label={s} />
            ))}
          </Box>
          {active ? (
            <ActiveJob
              key={active.id + active.status}
              job={active}
              title={place(active)}
              notes={
                incidents
                  .find((i) => i.id === active.incidentId)
                  ?.reports.flatMap((r) => (r.note ? [r.note] : [])) ?? []
              }
              onAdvance={(note) => {
                store.advance(active.id, note)
                notify(`Status updated: ${JOB_LABEL[NEXT_STATUS[active.status]!]}.`)
              }}
            />
          ) : (
            <>
              {last && (
                <Alert severity={last.status === 'cancelled' ? 'warning' : 'success'}>
                  {last.status === 'cancelled'
                    ? `Cancelled, the operator resolved it: ${place(last)}.`
                    : `Done: ${place(last)}.`}
                </Alert>
              )}
              <Alert severity="info">No job right now. New jobs appear here.</Alert>
            </>
          )}
        </>
      )}
    </Box>
  )
}

function ActiveJob({
  job,
  title,
  notes,
  onAdvance,
}: {
  job: Job
  title: string
  notes: string[]
  onAdvance: (note?: string) => void
}) {
  const [note, setNote] = useState(job.note ?? '')
  const tooLong = note.trim().length > NOTE_MAX
  // The next step's button appears where the last one was, so a double tap would skip a step.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <Card component="section" aria-label="My job">
      <CardContent sx={{ display: 'grid', gap: 2 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        <Stepper activeStep={STEPS.indexOf(job.status)} alternativeLabel>
          {STEPS.map((s) => (
            <Step key={s}>
              <StepLabel>{JOB_LABEL[s]}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {notes.length > 0 && (
          <Box>
            <Typography variant="subtitle2">Report notes</Typography>
            {notes.map((n, i) => (
              <Typography key={i} variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                • {n}
              </Typography>
            ))}
          </Box>
        )}
        <TextField
          label="Your note (optional)"
          multiline
          minRows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          error={tooLong}
          helperText={
            tooLong ? `Keep the note under ${NOTE_MAX} characters.` : `${note.trim().length} / ${NOTE_MAX}`
          }
        />
        <Button
          size="large"
          variant="contained"
          color={job.status === 'on_site' ? 'success' : 'primary'}
          disabled={!ready || tooLong}
          onClick={() => onAdvance(note.trim())}
        >
          {BUTTON[job.status]}
        </Button>
      </CardContent>
    </Card>
  )
}
