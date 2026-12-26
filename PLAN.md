# City Traffic Operations Center: Plan

**Goal:** an operator sees all 40 intersections and knows what to do next.
**Must:** intersection states, alerts from 3 sources, duplicate merging, explained priority.
**Out:** login, backend. **Stack:** React, TypeScript, Vite, MUI (custom theme), localStorage.

## 1. Data model
```ts
Intersection { id; name; importance: 1|2|3 }          // 40, seeded
Report   { id; intersectionId; type; source: 'sensor'|'driver'|'technician'; note?; at }
Incident { id; intersectionId; type; reports: Report[]; status: 'open'|'acknowledged'|'resolved';
           createdAt; resolvedAt? }
type ProblemType = 'signal_dark'|'collision'|'stuck_signal'|'flooding'|'congestion'|'sensor_fault'|'other'
```
- **Merge:** same intersection + same type, not resolved, however old. Otherwise a new incident.
- **Priority (0-100), computed and not stored:** type severity (max 50) + intersection importance (max 20) + evidence (1 / 2 / 3 source types = 5 / 12 / 20) + waiting time (max 10). Each factor is shown with its points.
- **Intersection state:** derived from its worst unresolved incident: OK / warning / critical.

## 2. Screen and files
One screen, top to bottom: **Next step** card (top incident, why, recommended action, Acknowledge / Resolve), then the ranked alert queue beside an 8×5 intersection grid. A small form injects reports, standing in for real sensors, drivers and technicians.
```
src/
  main.tsx, App.tsx, theme.ts, types.ts
  domain/  merge.ts, priority.ts, actions.ts (next step per type), domain.test.ts
  data/    seed.ts, storage.ts, useStore.ts (useReducer + localStorage)
  components/ NextStepCard, AlertQueue, IncidentDetails, IntersectionGrid, ReportForm
```
**Build order:** domain logic and tests → store and seed → Next step card and queue → grid → report form → polish.
**Later, only if time allows, in your order:** manager trends, driver route check, dispatch (skills, location, shift), technician phone view, live updates, offline, AI assistant.

## 3. Edge cases
- Repeated sensor pings: merged, and repeats from one source add no points.
- Same problem reported after resolve: new incident.
- Two problem types at one intersection: two incidents; the grid shows the worst.
- Equal scores: older incident first.
- No open alerts: the card says "All clear".
- Acknowledged incident: stays in the queue, but Next step moves to the next unacknowledged one.
- Corrupt or full localStorage: fall back to seed data or memory, and show a warning.
- Two tabs open: sync through the `storage` event.

## 4. Ambiguities and suggested assumptions
| Question | Assumption |
|---|---|
| What is "the same problem"? | Same intersection and type, until resolved. No text matching. |
| Reports of type "other"? | Never auto-merged. |
| Where do alerts come from? | Seed data plus the report form. No automatic simulator. |
| Real map? | No. A schematic grid with made-up street names. |
| How are incidents closed without dispatch? | Operator clicks Resolve. |
| UI language? | English, left to right. |
| localStorage and technician phones? | It cannot sync across devices. A later phone view would work only in the same browser. |
| Offline? | Data is local, so the open app keeps working. Reloading while offline needs a service worker (later). |
