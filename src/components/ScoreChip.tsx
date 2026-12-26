import Chip from '@mui/material/Chip'
import { CRITICAL_SCORE } from '../domain/priority'

export function ScoreChip({ score }: { score: number }) {
  const critical = score >= CRITICAL_SCORE
  return (
    <Chip
      size="small"
      color={critical ? 'error' : 'warning'}
      label={`${critical ? 'Critical' : 'Warning'} · ${score}`}
      sx={{ fontWeight: 700 }}
    />
  )
}
