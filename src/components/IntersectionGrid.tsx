import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { AVENUES, INTERSECTIONS } from '../data/seed'
import { intersectionState, type IntersectionState, type RankedIncident } from '../domain/priority'

const STYLE: Record<IntersectionState, { bg: string; color: string; mark: string; label: string }> = {
  ok: { bg: '#e3f1e4', color: '#1b5e20', mark: '✓', label: 'OK' },
  warning: { bg: 'warning.main', color: 'warning.contrastText', mark: '!', label: 'Warning' },
  critical: { bg: 'error.main', color: 'error.contrastText', mark: '!!', label: 'Critical' },
}

interface Props {
  ranked: RankedIncident[]
  selected?: string
  onSelect: (id?: string) => void
}

export function IntersectionGrid({ ranked, selected, onSelect }: Props) {
  return (
    <Card component="section" aria-label="Intersections">
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          All {INTERSECTIONS.length} intersections
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 0.5, sm: 1 },
            gridTemplateColumns: `repeat(${AVENUES.length}, minmax(0, 1fr))`,
          }}
        >
          {INTERSECTIONS.map((x) => {
            const style = STYLE[intersectionState(ranked, x.id)]
            const description = `${x.id}: ${x.name}, ${style.label}`
            return (
              <Tooltip key={x.id} title={description}>
                <ButtonBase
                  focusRipple
                  aria-label={description}
                  aria-pressed={selected === x.id}
                  onClick={() => onSelect(selected === x.id ? undefined : x.id)}
                  sx={{
                    aspectRatio: '1',
                    flexDirection: 'column',
                    borderRadius: 1,
                    bgcolor: style.bg,
                    color: style.color,
                    fontWeight: 700,
                    fontSize: { xs: '0.7rem', sm: '0.85rem' },
                    outline: selected === x.id ? '3px solid' : 'none',
                    outlineColor: 'primary.main',
                    '&.Mui-focusVisible': { outline: '3px solid #0f7c8c' },
                  }}
                >
                  <span>{x.id}</span>
                  <span aria-hidden>{style.mark}</span>
                </ButtonBase>
              </Tooltip>
            )
          })}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
          {Object.values(STYLE).map((s) => (
            <Box key={s.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 14, height: 14, borderRadius: 0.5, bgcolor: s.bg }} />
              <Typography variant="body2">
                {s.mark} {s.label}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Select an intersection to filter the alerts.
        </Typography>
      </CardContent>
    </Card>
  )
}
