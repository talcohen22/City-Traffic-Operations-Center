import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { RECOMMENDED_ACTION } from '../domain/actions'
import { ago, SOURCE_LABEL, TYPE_LABEL } from '../domain/labels'
import type { RankedIncident } from '../domain/priority'
import { IncidentActions, type AlertHandlers } from './IncidentActions'
import { ScoreBreakdown } from './ScoreBreakdown'

interface Props extends AlertHandlers {
  item?: RankedIncident
  crew?: string
  crewNote?: string
  now: number
  onClose: () => void
}

export function IncidentDetails({ item, crew, crewNote, now, onClose, ...handlers }: Props) {
  if (!item) return null
  const { incident, intersection, score, factors } = item
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {TYPE_LABEL[incident.type]} at {intersection.name} ({intersection.id})
      </DialogTitle>
      <DialogContent>
        <Typography gutterBottom>{RECOMMENDED_ACTION[incident.type]}</Typography>
        {crew && <Typography sx={{ fontWeight: 600 }}>Technician: {crew}</Typography>}
        {crewNote && <Typography sx={{ overflowWrap: 'anywhere' }}>Note: {crewNote}</Typography>}
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Priority {score} of 100
        </Typography>
        <ScoreBreakdown factors={factors} />
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2">Reports ({incident.reports.length})</Typography>
        <List dense disablePadding>
          {[...incident.reports].reverse().map((r) => (
            <ListItem key={r.id} disableGutters>
              <ListItemText
                primary={`${SOURCE_LABEL[r.source]} · ${ago(r.at, now)}`}
                secondary={r.note || 'No note'}
                sx={{ overflowWrap: 'anywhere' }}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap' }}>
        <Button onClick={onClose}>Close</Button>
        <IncidentActions incident={incident} crew={crew} {...handlers} />
      </DialogActions>
    </Dialog>
  )
}
