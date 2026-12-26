import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'

interface Props<T extends string> {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}

export function FilterToggle<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      aria-label={label}
      value={value}
      // Clicking the selected button gives null; keep the current choice.
      onChange={(_, next: T | null) => next && onChange(next)}
      sx={{ flexWrap: 'wrap' }}
    >
      {options.map(([option, text]) => (
        <ToggleButton key={option} value={option}>
          {text}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
