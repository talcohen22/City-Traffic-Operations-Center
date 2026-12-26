import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { INTERSECTIONS } from '../data/seed'
import { SOURCE_LABEL, TYPE_LABEL } from '../domain/labels'
import { NOTE_MAX, validateReport, type ReportDraft } from '../domain/validate'
import { PROBLEM_TYPES, SOURCES, type ProblemType, type Report, type Source } from '../types'

interface Props {
  initialIntersection?: string
  onSubmit: (report: Omit<Report, 'id' | 'at'>) => void
  onClose: () => void
}

export function ReportForm({ initialIntersection = '', onSubmit, onClose }: Props) {
  const [draft, setDraft] = useState<ReportDraft>({
    intersectionId: initialIntersection,
    type: '',
    source: '',
    note: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? validateReport(draft) : {}
  const set = (change: Partial<ReportDraft>) => setDraft((d) => ({ ...d, ...change }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const { intersectionId, type, source, note } = draft
    if (Object.keys(validateReport(draft)).length || !type || !source) return
    onSubmit({ intersectionId, type, source, note: note.trim() || undefined })
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={submit} noValidate>
        <DialogTitle>New report</DialogTitle>
        <DialogContent>
          <Autocomplete
            options={INTERSECTIONS}
            getOptionLabel={(x) => `${x.id}: ${x.name}`}
            value={INTERSECTIONS.find((x) => x.id === draft.intersectionId) ?? null}
            onChange={(_, x) => set({ intersectionId: x?.id ?? '' })}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Intersection"
                margin="dense"
                required
                error={!!errors.intersectionId}
                helperText={errors.intersectionId}
              />
            )}
          />
          <TextField
            select
            fullWidth
            required
            margin="dense"
            label="Problem type"
            value={draft.type}
            onChange={(e) => set({ type: e.target.value as ProblemType })}
            error={!!errors.type}
            helperText={errors.type}
          >
            {PROBLEM_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {TYPE_LABEL[t]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            required
            margin="dense"
            label="Reported by"
            value={draft.source}
            onChange={(e) => set({ source: e.target.value as Source })}
            error={!!errors.source}
            helperText={errors.source}
          >
            {SOURCES.map((s) => (
              <MenuItem key={s} value={s}>
                {SOURCE_LABEL[s]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            multiline
            minRows={2}
            margin="dense"
            label="Note"
            required={draft.type === 'other'}
            value={draft.note}
            onChange={(e) => set({ note: e.target.value })}
            error={!!errors.note || draft.note.trim().length > NOTE_MAX}
            helperText={errors.note ?? `${draft.note.trim().length} / ${NOTE_MAX}`}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            Add report
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
