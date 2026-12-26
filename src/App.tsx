import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Container from '@mui/material/Container'
import Snackbar from '@mui/material/Snackbar'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { INTERSECTIONS } from './data/seed'
import { useHashRoute, useNow, useStore } from './data/useStore'
import { rankIncidents } from './domain/priority'
import { DriverView } from './views/DriverView'
import { OperationsView } from './views/OperationsView'
import { TechnicianView } from './views/TechnicianView'
import { TrendsView } from './views/TrendsView'

const TABS = [
  ['ops', 'Operations'],
  ['tech', 'Technician'],
  ['drive', 'Driver'],
  ['trends', 'Trends'],
] as const

export default function App() {
  const [message, setMessage] = useState('')
  const store = useStore(setMessage)
  const now = useNow()
  const [page, param] = useHashRoute()
  const tab = TABS.find(([id]) => id === page)?.[0] ?? 'ops'
  // Notices are for staff; drop them while the driver screen is open.
  useEffect(() => {
    if (tab === 'drive') setMessage('')
  }, [tab, message])
  const ranked = rankIncidents(store.state.incidents, INTERSECTIONS, now)

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ pt: 1 }}>
          <Typography variant="h6" component="h1">
            City Traffic Operations Center
          </Typography>
        </Toolbar>
        <Tabs value={tab} variant="scrollable" textColor="inherit" indicatorColor="secondary" aria-label="Screens">
          {TABS.map(([id, label]) => (
            <Tab key={id} value={id} label={label} component="a" href={`#/${id}`} />
          ))}
        </Tabs>
      </AppBar>
      <Container
        component="main"
        maxWidth="xl"
        sx={{ py: 2, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}
      >
        {store.warning && <Alert severity="error">{store.warning}</Alert>}
        {tab === 'ops' && <OperationsView store={store} ranked={ranked} now={now} notify={setMessage} />}
        {tab === 'tech' && <TechnicianView store={store} technicianId={param} now={now} notify={setMessage} />}
        {tab === 'drive' && <DriverView ranked={ranked} />}
        {tab === 'trends' && <TrendsView incidents={store.state.incidents} now={now} />}
      </Container>
      <Snackbar open={!!message && tab !== 'drive'} autoHideDuration={4000} onClose={() => setMessage('')} message={message} />
    </>
  )
}
