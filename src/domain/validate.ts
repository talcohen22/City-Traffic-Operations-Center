import type { ProblemType, Source } from '../types'

export const NOTE_MAX = 200

export interface ReportDraft {
  intersectionId: string
  type: ProblemType | ''
  source: Source | ''
  note: string
}

type DraftErrors = Partial<Record<keyof ReportDraft, string>>

export function validateReport(draft: ReportDraft): DraftErrors {
  const errors: DraftErrors = {}
  if (!draft.intersectionId) errors.intersectionId = 'Choose an intersection.'
  if (!draft.type) errors.type = 'Choose the problem type.'
  if (!draft.source) errors.source = 'Choose who reported it.'
  const note = draft.note.trim()
  if (draft.type === 'other' && !note) errors.note = 'Describe the problem for type "Other".'
  else if (note.length > NOTE_MAX) errors.note = `Keep the note under ${NOTE_MAX} characters.`
  return errors
}
