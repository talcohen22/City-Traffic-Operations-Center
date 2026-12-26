# City Traffic Operations Center

One system for a small team that keeps 40 intersections moving. It runs entirely in the browser.

| Screen | For | What it does |
|---|---|---|
| Operations | Operator | Shows the next step, a ranked alert queue and all 40 intersections. Add reports, acknowledge, dispatch, resolve. |
| Technician | Technician's phone | Shows the job; move it from En route to On site to Fixed, with a note. |
| Driver | Public | Lists reported problems between two intersections. |
| Trends | Manager | Time to acknowledge and resolve, and alert count, over 14 days. |

## Run it

Needs Node.js (developed on 22).

```
npm install
npm run dev       # development, http://localhost:5173
npm test          # unit tests
npm run build     # type check and production build
npm run preview   # serve the build, http://localhost:4173 (needed for offline reload)
```

**Live demo:** open `#/ops` in one tab and `#/tech` in another, **on the same port**. Each port has its own data.

**Reset the sample data:** delete `traffic-ops.state.v2` from localStorage and reload.

## Key decisions

- **No backend.** State is one object in localStorage; tabs sync through the browser's `storage` event.
- **Logic apart from UI.** Merging, priority, dispatch, routes and metrics are pure functions in `src/domain/`, with unit tests.
- **Explainable priority (0-100).** Problem severity (50) + intersection importance (20) + number of different source types (20) + waiting time (10). Every score shows these parts.
- **Repeats add no weight.** Ten pings from one sensor count the same as one.
- **Offline.** A service worker caches the built app; changes are already stored locally.
- **Stack.** React, TypeScript, Vite, MUI with a custom theme.

## Assumptions

- Two reports are the same problem if they share an intersection and type and the alert is unresolved. "Other" is never merged.
- Sensors, drivers and technicians are simulated by the operator's **New report** form.
- The city is a schematic grid; a route runs along the street, then along the avenue.
- A technician marking a job **Fixed** resolves the alert.
- "Improving" means shorter median times than the week before.
- There is no login. Trend history, technicians and shifts are sample data.

## Limits and what I'd do next

1. **A sync server**, so real phones and several operators share data. Today it works within one browser.
2. **AI assistant** ("What should I handle first?"). Not built; the Next step card answers that one question with fixed rules.
3. **Report forms for drivers and technicians**, and real sensor input.
4. **Bring back acknowledged alerts with no technician.** The Next step card currently skips them while other alerts wait.
5. **Fix two known issues:** damaged saved data is replaced by sample data without a backup, and an active filter can hide a new alert.
6. **End-to-end tests** in the repository, and splitting the JavaScript bundle (over 500 kB).
