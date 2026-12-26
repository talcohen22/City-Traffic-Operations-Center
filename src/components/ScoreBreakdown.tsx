import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import type { Factor } from '../domain/priority'

export function ScoreBreakdown({ factors }: { factors: Factor[] }) {
  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
      {factors.map((f) => (
        <li key={f.label}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="body2">
              <strong>{f.label}:</strong> {f.detail}
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
              +{f.points} / {f.max}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={(f.points / f.max) * 100}
            aria-label={`${f.label} points`}
          />
        </li>
      ))}
    </Box>
  )
}
