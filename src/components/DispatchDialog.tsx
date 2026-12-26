import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import type { Candidate } from '../domain/dispatch'

interface Props {
  title: string
  skill: string
  candidates: Candidate[]
  error?: string
  onAssign: (technicianId: string) => void
  onClose: () => void
}

export function DispatchDialog({ title, skill, candidates, error, onAssign, onClose }: Props) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Dispatch to {title}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        {!candidates.some((c) => c.available) && (
          <Alert severity="warning">
            No technician with the {skill} skill is free and on shift. The reasons are listed below.
          </Alert>
        )}
        <List>
          {candidates.map(({ technician, available, reason }) => (
            <ListItem key={technician.id} divider disableGutters sx={{ gap: 2 }}>
              <ListItemText
                primary={technician.name}
                secondary={reason}
                sx={{ opacity: available ? 1 : 0.65 }}
              />
              <Button
                variant="contained"
                disabled={!available}
                aria-label={`Assign ${technician.name}`}
                onClick={() => onAssign(technician.id)}
              >
                Assign
              </Button>
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
