import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { AlertQueue } from '../components/AlertQueue'
import { DispatchDialog } from '../components/DispatchDialog'
import { IncidentDetails } from '../components/IncidentDetails'
import { IntersectionGrid } from '../components/IntersectionGrid'
import { ClosingNotes } from '../components/ClosingNotes'
import { NextStepCard } from '../components/NextStepCard'
import { ReportForm } from '../components/ReportForm'
import { INTERSECTIONS } from '../data/seed'
import type { Store } from '../data/useStore'
import { isActiveJob, rankTechnicians, REQUIRED_SKILL } from '../domain/dispatch'
import { JOB_LABEL, TYPE_LABEL } from '../domain/labels'
import { nextStep, type RankedIncident } from '../domain/priority'
import type { Report } from '../types'

interface Props {
  store: Store
  ranked: RankedIncident[]
  now: number
  notify: (message: string) => void
}

export function OperationsView({ store, ranked, now, notify }: Props) {
  const [filterId, setFilterId] = useState<string>()
  const [detailsId, setDetailsId] = useState<string>()
  const [dispatchId, setDispatchId] = useState<string>()
  const [dispatchFailure, setDispatchFailure] = useState<string>()
  const [resolveId, setResolveId] = useState<string>()
  const [formOpen, setFormOpen] = useState(false)

  const { jobs, technicians } = store.state
  const find = (id?: string) => ranked.find((r) => r.incident.id === id)
  const crewFor = (incidentId?: string) => {
    const job = jobs.find((j) => j.incidentId === incidentId && isActiveJob(j))
    const name = technicians.find((t) => t.id === job?.technicianId)?.name
    return job && `${name ?? 'Technician'} · ${JOB_LABEL[job.status]}`
  }
  const noteFor = (incidentId?: string) =>
    jobs.find((j) => j.incidentId === incidentId && isActiveJob(j))?.note
  const next = nextStep(ranked)
  const toDispatch = find(dispatchId)
  const toResolve = find(resolveId)

  const handlers = {
    onAcknowledge: (id: string) => {
      store.acknowledge(id)
      setDetailsId(undefined)
      notify('Alert acknowledged.')
    },
    onDispatch: (id: string) => {
      setDetailsId(undefined)
      setDispatchFailure(undefined)
      setDispatchId(id)
    },
    // Resolving cannot be undone, so it is confirmed first.
    onResolve: setResolveId,
  }

  const assign = (technicianId: string) => {
    const error = store.assign(dispatchId!, technicianId)
    if (error) return setDispatchFailure(error)
    setDispatchId(undefined)
    notify(`${technicians.find((t) => t.id === technicianId)?.name} has been dispatched.`)
  }

  const confirmResolve = () => {
    if (toResolve) store.resolve(toResolve.incident.id)
    setResolveId(undefined)
    setDetailsId(undefined)
    notify('Alert resolved.')
  }

  const onReport = (input: Omit<Report, 'id' | 'at'>) => {
    const { merged, incident } = store.report(input)
    setFormOpen(false)
    notify(
      merged
        ? `Merged with the existing ${TYPE_LABEL[incident.type].toLowerCase()} alert at ${incident.intersectionId} (${incident.reports.length} reports).`
        : `New alert opened at ${incident.intersectionId}.`,
    )
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ flexGrow: 1 }}>
          {ranked.length} open alert{ranked.length === 1 ? '' : 's'} ·{' '}
          {ranked.filter((r) => r.incident.status === 'open').length} waiting for you
        </Typography>
        <Button variant="contained" onClick={() => setFormOpen(true)}>
          New report
        </Button>
      </Box>
      <NextStepCard next={next} crew={crewFor(next?.incident.id)} crewNote={noteFor(next?.incident.id)} onDetails={setDetailsId} {...handlers} />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'start',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 6fr)' },
        }}
      >
        <AlertQueue
          ranked={ranked}
          filter={INTERSECTIONS.find((x) => x.id === filterId)}
          now={now}
          crewFor={crewFor}
          onClearFilter={() => setFilterId(undefined)}
          onSelect={setDetailsId}
        />
        <IntersectionGrid ranked={ranked} selected={filterId} onSelect={setFilterId} />
      </Box>

      <ClosingNotes state={store.state} now={now} />

      <IncidentDetails
        item={find(detailsId)}
        crew={crewFor(detailsId)}
        crewNote={noteFor(detailsId)}
        now={now}
        onClose={() => setDetailsId(undefined)}
        {...handlers}
      />
      {toDispatch && (
        <DispatchDialog
          title={`${TYPE_LABEL[toDispatch.incident.type]} at ${toDispatch.intersection.id}`}
          skill={REQUIRED_SKILL[toDispatch.incident.type]}
          candidates={rankTechnicians(toDispatch.incident, store.state, now)}
          error={dispatchFailure}
          onAssign={assign}
          onClose={() => setDispatchId(undefined)}
        />
      )}
      {formOpen && (
        <ReportForm initialIntersection={filterId} onSubmit={onReport} onClose={() => setFormOpen(false)} />
      )}
      <Dialog open={!!toResolve} onClose={() => setResolveId(undefined)}>
        <DialogTitle>Resolve this alert?</DialogTitle>
        <DialogContent>
          {toResolve && `${TYPE_LABEL[toResolve.incident.type]} at ${toResolve.intersection.name}.`} It will
          leave the queue and cannot be reopened.
          {crewFor(resolveId) && ' The technician’s job will be cancelled.'}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResolveId(undefined)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={confirmResolve}>
            Resolve alert
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
