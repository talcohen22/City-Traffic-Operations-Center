# Phase 2 Plan: the "later" items

Same stack, no backend, no login, localStorage. The AI assistant is not in this phase.

## 1. Data model
```ts
Technician { id; name; skills: Skill[]; locationId; shiftStart; shiftEnd }   // 6, seeded
Job        { id; incidentId; technicianId;
             status: 'assigned'|'en_route'|'on_site'|'fixed'|'cancelled';
             assignedAt; updatedAt; note? }
Incident   + acknowledgedAt?                       // needed for response times
AppState   { incidents; jobs; technicians }        // one localStorage key
type Skill = 'electrical'|'signals'|'drainage'|'sensors'|'road'
```
Each problem type needs one skill. The new data shape uses a new storage key, so current saved alerts are replaced by fresh sample data.

## 2. Screens (tabs, addressed by `#/...`, no router library)
| Tab | What it does |
|---|---|
| Operations | Today's screen, plus **Dispatch** on an alert: technicians ranked by skill, shift, availability and distance, with the reason shown |
| Technician (phone) | Pick your name, see your job, tap En route → On site → Fixed |
| Driver | Pick start and end, see the problems on that route in plain words (no scores or internal notes) |
| Trends | Median time to acknowledge and to resolve, and alert count, per day for 14 days; this week against last week |

```
domain/  dispatch.ts, route.ts, metrics.ts (+ tests)
data/    seed.ts (+ technicians, 14 days of history), storage.ts, useStore.ts
views/   OperationsView, TechnicianView, DriverView, TrendsView
components/ DispatchDialog, TrendChart (MUI boxes, no chart library)
```
- **Live:** all tabs sync through the `storage` event; a notice appears when a new alert or job update arrives.
- **Offline:** a service worker caches the app so it reloads without a connection. Changes are already stored locally.

**Build order:** dispatch → technician view → live → trends → driver → offline. This differs from your list because the technician view needs dispatch, and trends need the new timestamps.

## 3. Edge cases
- No qualified technician on shift: say so, and show why each one is unavailable.
- A technician has one active job; an alert has one active job.
- Operator resolves an alert with an active job: the job is cancelled and the phone says so.
- Shift ends mid-job: the job stays. Shifts may cross midnight.
- Same start and end on the driver tab: check that one intersection.
- No history for a day: show a gap, not zero minutes.

## 4. Ambiguities and suggested assumptions
| Question | Assumption |
|---|---|
| Real phones? | **localStorage cannot sync between devices.** The phone view works in the same browser (a second tab in phone size). Real phones would need a small sync server. |
| What does "Fixed" do? | It resolves the alert. |
| Does dispatching acknowledge? | Yes. |
| What is "improving"? | Shorter response and resolve times than the week before. |
| What is a "route"? | The shortest path on the grid: along the street, then along the avenue. |
| Distance to a technician? | Number of grid blocks from their last job or starting point. |
| Is trend history real? | No, it is sample data plus whatever you resolve. |
