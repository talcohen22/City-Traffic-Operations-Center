import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

interface Props {
  title: string
  unit: string
  points: { label: string; value: number | null }[]
}

/** One series of daily bars. A day without data is left empty. */
export function TrendChart({ title, unit, points }: Props) {
  const max = Math.max(1, ...points.map((p) => p.value ?? 0))
  return (
    <Card component="section" aria-label={title}>
      <CardContent>
        <Typography variant="h6" component="h3">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {unit}, last {points.length} days · highest {Math.round(max)}
        </Typography>
        <Box sx={{ display: 'flex', gap: '2px', height: 140, mt: 2, borderBottom: 1, borderColor: 'divider' }}>
          {points.map((p) => {
            const text = `${p.label}: ${p.value === null ? 'no data' : `${Math.round(p.value)} ${unit.toLowerCase()}`}`
            return (
              <Tooltip key={p.label} title={text}>
                {/* The whole column is the hover target, not only the bar. */}
                <Box
                  tabIndex={0}
                  role="img"
                  aria-label={text}
                  sx={{ flex: 1, display: 'flex', alignItems: 'flex-end', '&:hover > div': { opacity: 0.75 } }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: `${((p.value ?? 0) / max) * 100}%`,
                      bgcolor: 'primary.main',
                      borderRadius: '4px 4px 0 0',
                    }}
                  />
                </Box>
              </Tooltip>
            )
          })}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption">{points[0]?.label}</Typography>
          <Typography variant="caption">{points.at(-1)?.label}</Typography>
        </Box>
      </CardContent>
    </Card>
  )
}
