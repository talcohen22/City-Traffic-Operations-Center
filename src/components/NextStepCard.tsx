import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { RECOMMENDED_ACTION } from '../domain/actions'
import { TYPE_LABEL } from '../domain/labels'
import type { RankedIncident } from '../domain/priority'
import { IncidentActions, type AlertHandlers } from './IncidentActions'
import { ScoreBreakdown } from './ScoreBreakdown'
import { ScoreChip } from './ScoreChip'

interface Props extends AlertHandlers {
  next?: RankedIncident
  crew?: string
  crewNote?: string
  onDetails: (id: string) => void
}

export function NextStepCard({ next, crew, crewNote, onDetails, ...handlers }: Props) {
  if (!next) {
    return (
      <Alert severity="success" variant="outlined" sx={{ bgcolor: 'background.paper' }}>
        <strong>All clear.</strong> No open problems. New reports will appear here.
      </Alert>
    )
  }
  const { incident, intersection, score, factors } = next
  const acknowledged = incident.status === 'acknowledged'
  return (
    <Card
      component="section"
      aria-label="Next step"
      sx={{ borderTop: 6, borderTopColor: 'secondary.main' }}
    >
      <CardContent
        sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' } }}
      >
        <Box>
          <Typography variant="overline" color="secondary" sx={{ fontWeight: 700 }}>
            {acknowledged ? 'All alerts acknowledged · follow up on' : 'Your next step'}
          </Typography>
          <Typography variant="h5" component="h2" gutterBottom>
            {TYPE_LABEL[incident.type]} at {intersection.name} ({intersection.id})
          </Typography>
          <ScoreChip score={score} />
          <Typography sx={{ my: 2 }}>
            {acknowledged
              ? crew
                ? 'A technician is on it. Follow their progress.'
                : 'Dispatch a technician, or resolve the alert if the problem is gone.'
              : RECOMMENDED_ACTION[incident.type]}
          </Typography>
          {crew && <Typography sx={{ mb: 2, fontWeight: 600 }}>Technician: {crew}</Typography>}
          {crewNote && <Typography sx={{ mb: 2, overflowWrap: 'anywhere' }}>Note: {crewNote}</Typography>}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <IncidentActions incident={incident} crew={crew} {...handlers} />
            <Button onClick={() => onDetails(incident.id)}>View reports</Button>
          </Box>
        </Box>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Why this comes first ({score} of 100)
          </Typography>
          <ScoreBreakdown factors={factors} />
        </Box>
      </CardContent>
    </Card>
  )
}
