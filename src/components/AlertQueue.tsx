import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { filterAlerts, NO_FILTERS, type AlertFilters } from '../domain/filter'
import { ago, TYPE_LABEL } from '../domain/labels'
import { lastReportAt } from '../domain/merge'
import type { RankedIncident } from '../domain/priority'
import type { Intersection } from '../types'
import { FilterToggle } from './FilterToggle'
import { ScoreChip } from './ScoreChip'

interface Props {
  ranked: RankedIncident[]
  filter?: Intersection
  now: number
  crewFor: (incidentId: string) => string | undefined
  onClearFilter: () => void
  onSelect: (id: string) => void
}

export function AlertQueue({ ranked, filter, now, crewFor, onClearFilter, onSelect }: Props) {
  const [filters, setFilters] = useState<AlertFilters>(NO_FILTERS)
  const here = filter ? ranked.filter((r) => r.intersection.id === filter.id) : ranked
  const shown = filterAlerts(here, filters)
  const filtered = filters.level !== 'all' || filters.status !== 'all'
  return (
    <Card component="section" aria-label="Alert queue">
      <CardContent>
        <Typography variant="h6" component="h2">
          Alerts by priority ({shown.length}
          {filtered && ` of ${here.length}`})
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          <FilterToggle
            label="Filter by severity"
            value={filters.level}
            options={[
              ['all', 'All levels'],
              ['critical', 'Critical'],
              ['warning', 'Warning'],
            ]}
            onChange={(level) => setFilters((f) => ({ ...f, level }))}
          />
          <FilterToggle
            label="Filter by acknowledgement"
            value={filters.status}
            options={[
              ['all', 'Any status'],
              ['open', 'New'],
              ['acknowledged', 'Acknowledged'],
            ]}
            onChange={(status) => setFilters((f) => ({ ...f, status }))}
          />
        </Box>
        {filter && (
          <Chip label={`Only ${filter.id}: ${filter.name}`} onDelete={onClearFilter} sx={{ mt: 1 }} />
        )}
        {shown.length === 0 ? (
          <Box sx={{ py: 3 }}>
            <Typography color="text.secondary">
              {here.length > 0
                ? 'No alerts match these filters.'
                : filter
                  ? 'No open problems at this intersection.'
                  : 'No open alerts.'}
            </Typography>
            {here.length > 0 && <Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
          </Box>
        ) : (
          <List disablePadding>
            {shown.map(({ incident, intersection, score }) => (
              <ListItemButton
                key={incident.id}
                divider
                onClick={() => onSelect(incident.id)}
                sx={{ px: 0, gap: 1, flexWrap: 'wrap' }}
              >
                <ListItemText
                  primary={`${TYPE_LABEL[incident.type]} · ${intersection.id}`}
                  secondary={`${intersection.name} · ${incident.reports.length} report${
                    incident.reports.length === 1 ? '' : 's'
                  } · latest ${ago(lastReportAt(incident), now)}${
                    crewFor(incident.id) ? ` · ${crewFor(incident.id)}` : ''
                  }`}
                  sx={{ minWidth: 160 }}
                />
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {incident.status === 'acknowledged' && (
                    <Chip size="small" variant="outlined" label="Acknowledged" />
                  )}
                  <ScoreChip score={score} />
                </Box>
              </ListItemButton>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  )
}
