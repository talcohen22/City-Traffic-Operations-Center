import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { TrendChart } from '../components/TrendChart'
import { change, dailyMetrics, weekComparison } from '../domain/metrics'
import type { Incident } from '../types'

const show = (value: number | null) => (value === null ? '–' : String(Math.round(value)))

export function TrendsView({ incidents, now }: { incidents: Incident[]; now: number }) {
  if (incidents.length === 0) return <Typography>No alerts yet, so there is nothing to compare.</Typography>

  const days = dailyMetrics(incidents, now).map((d) => ({
    ...d,
    label: new Date(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
  }))
  const { current, previous } = weekComparison(incidents, now)
  const tiles = [
    { title: 'Median time to acknowledge', unit: 'min', now: current.ackMinutes, before: previous.ackMinutes, timed: true },
    { title: 'Median time to resolve', unit: 'min', now: current.resolveMinutes, before: previous.resolveMinutes, timed: true },
    { title: 'Alerts opened', unit: '', now: current.count, before: previous.count, timed: false },
  ]

  return (
    <>
      <Typography variant="h5" component="h2">
        Last 7 days against the 7 before
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
        {tiles.map((tile) => {
          const delta = change(tile.now, tile.before)
          // Shorter times are better; more alerts is neither good nor bad.
          const verdict = !tile.timed || !delta ? undefined : delta < 0 ? 'better' : 'worse'
          return (
            <Card key={tile.title}>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  {tile.title}
                </Typography>
                <Typography variant="h4" component="p">
                  {show(tile.now)} {tile.unit}
                </Typography>
                <Typography
                  variant="body2"
                  color={verdict === 'better' ? 'success.main' : verdict ? 'error.main' : 'text.secondary'}
                >
                  {delta === null
                    ? 'Nothing to compare with'
                    : `${delta > 0 ? '▲' : delta < 0 ? '▼' : ''} ${Math.abs(delta)}% (was ${show(tile.before)})${verdict ? ` · ${verdict}` : ''}`}
                </Typography>
              </CardContent>
            </Card>
          )
        })}
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(3, 1fr)' } }}>
        <TrendChart title="Time to acknowledge" unit="Minutes" points={days.map((d) => ({ label: d.label, value: d.ackMinutes }))} />
        <TrendChart title="Time to resolve" unit="Minutes" points={days.map((d) => ({ label: d.label, value: d.resolveMinutes }))} />
        <TrendChart title="Alerts opened" unit="Alerts" points={days.map((d) => ({ label: d.label, value: d.count }))} />
      </Box>
      <Accordion variant="outlined">
        <AccordionSummary expandIcon={<span aria-hidden>▾</span>}>Show as a table</AccordionSummary>
        <AccordionDetails>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Day</TableCell>
                  <TableCell align="right">Alerts</TableCell>
                  <TableCell align="right">Acknowledge (min)</TableCell>
                  <TableCell align="right">Resolve (min)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {days.map((d) => (
                  <TableRow key={d.day}>
                    <TableCell>{d.label}</TableCell>
                    <TableCell align="right">{d.count}</TableCell>
                    <TableCell align="right">{show(d.ackMinutes)}</TableCell>
                    <TableCell align="right">{show(d.resolveMinutes)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </AccordionDetails>
      </Accordion>
    </>
  )
}
