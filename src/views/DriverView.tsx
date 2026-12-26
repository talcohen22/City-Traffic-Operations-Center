import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { INTERSECTIONS } from '../data/seed'
import { DRIVER_ADVICE, TYPE_LABEL } from '../domain/labels'
import type { RankedIncident } from '../domain/priority'
import { route, routeProblems } from '../domain/route'

interface PlaceProps {
  label: string
  value: string
  error?: string
  onChange: (id: string) => void
}

function Place({ label, value, error, onChange }: PlaceProps) {
  return (
    <Autocomplete
      options={INTERSECTIONS}
      getOptionLabel={(x) => `${x.id}: ${x.name}`}
      value={INTERSECTIONS.find((x) => x.id === value) ?? null}
      onChange={(_, x) => onChange(x?.id ?? '')}
      renderInput={(params) => <TextField {...params} label={label} error={!!error} helperText={error} />}
    />
  )
}

export function DriverView({ ranked }: { ranked: RankedIncident[] }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [checked, setChecked] = useState(false)
  const path = checked && from && to ? route(from, to) : undefined
  const problems = path ? routeProblems(ranked, path) : []

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setChecked(true)
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 640, mx: 'auto', display: 'grid', gap: 2 }}>
      <Card>
        <CardContent component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 2 }}>
          <Typography variant="h6" component="h2">
            Check your route
          </Typography>
          <Place
            label="From"
            value={from}
            error={checked && !from ? 'Choose where you start.' : undefined}
            onChange={setFrom}
          />
          <Place
            label="To"
            value={to}
            error={checked && !to ? 'Choose where you are going.' : undefined}
            onChange={setTo}
          />
          <Button type="submit" variant="contained">
            Check route
          </Button>
        </CardContent>
      </Card>
      {!path ? (
        <Alert severity="info">Choose a start and an end to see problems on the way.</Alert>
      ) : (
        <Box component="section" aria-label="Route result" sx={{ display: 'grid', gap: 2 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {path.map((id) => {
              const affected = problems.some((p) => p.intersection.id === id)
              return (
                <Chip key={id} label={affected ? `${id} !` : id} color={affected ? 'warning' : 'default'} />
              )
            })}
          </Box>
          {problems.length === 0 ? (
            <Alert severity="success">No reported problems on your route.</Alert>
          ) : (
            problems.map(({ incident, intersection }) => (
              <Alert key={incident.id} severity="warning">
                <strong>
                  {TYPE_LABEL[incident.type]} at {intersection.name} ({intersection.id}).
                </strong>{' '}
                {DRIVER_ADVICE[incident.type]}
              </Alert>
            ))
          )}
        </Box>
      )}
    </Box>
  )
}
