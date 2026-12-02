# CLAUDE.md

Hallsta is a client-only React app for construction quality management (QA/QC inspections, issues) and FF&E activation (furniture, fixtures and equipment tracking, room readiness) on healthcare projects. It has no backend; all state lives in the browser.

## Commands

```bash
npm install
npm run dev        # Vite dev server (http://localhost:5173)
npm run build      # production build → dist/
npm run preview    # serve dist/

docker compose up --build              # nginx container → http://localhost:8080
docker build -t hallsta . && docker run --rm -p 8080:8080 hallsta
```

There are no tests and no linter. `npm run build` is the correctness check, so run it after every change.

## Stack

- React 18 + Vite 5, plain JavaScript (JSX, no TypeScript).
- react-router-dom 6 with `HashRouter` (routes look like `/#/quality`).
- No UI or chart libraries. Components and charts are hand-written; all styling is in `src/styles.css`.
- Font is Nunito, loaded from Google Fonts in `index.html`. Colours are a slate-neutral palette defined as tokens on `:root` in `styles.css`; change tokens there rather than hardcoding colours.
- Versions are pinned exactly in `package.json`. Keep it that way.

## Layout

```
src/
  main.jsx            routes; wraps the app in StoreProvider + HashRouter
  store.jsx           global state (useReducer + context), localStorage persistence, selectors
  seed.js             domain constants + deterministic demo-data generator + floor-plan geometry
  util.js             dates, ids, CSV download, seeded RNG
  styles.css          all styles; design tokens are CSS variables on :root
  components/
    Layout.jsx        sidebar nav, top bar with project switcher, <Outlet/>
    ui.jsx            Badge, Icon, Card, Kpi, Progress, PageHeader, Search, Select, Modal, FormModal, Empty
    Charts.jsx        Donut, HBars, StackBar, WeekColumns (div/SVG based)
  pages/
    Dashboard.jsx     KPIs and charts across all collections
    Quality.jsx       inspections/observations; Pass/Fail; "Raise issue" from a failed record
    Activation.jsx    FF&E pipeline (FFE_STAGES), bulk advance
    ReadinessMap.jsx  SVG floor plan; room panel toggles the turnover checklist
    Issues.jsx        kanban board (HTML5 drag-and-drop) + list view
    Reports.jsx       per-room close-out table, CSV exports, print
```

## State & data model

All data sits in one state object, persisted to `localStorage` under the key `hallsta-state-v1` (on load it falls back to the pre-rename key `plumbline-state-v1`):

```
{ projectId, projects[], rooms[], items[], inspections[], issues[] }
```

- Every record except `projects` has a `projectId`. Pages never filter by hand. They call `useProjectData()`, which returns `{ project, rooms, items, inspections, issues, roomById }` for the active project.
- Reducer actions (`store.jsx`): `setProject`, `upsert {coll, record}`, `upsertMany {coll, records}`, `remove {coll, id}`, `toggleCheck {roomId, checkId}`, `reset`.
- New records get `id: uid()`, plus `projectId: project.id`. Inspections and issues also get a display number from `nextNumber(state.<coll>, 'INS'|'OBS'|'ISS')`. Pass the **global** list, not the project-filtered one, so numbers stay unique.
- Derived values come from helpers in `store.jsx`. Reuse them rather than re-implementing:
  - `readiness(room)`: fraction of checklist items done.
  - `isInstalled(item)`: true for status `Installed` or `Verified`.
  - `roomLabel(room)`: display label for a room.
- Enumerations (`FFE_STAGES`, `ISSUE_STATUSES`, `PRIORITIES`, `RESULTS`, `DISCIPLINES`, `TEAM`, `CHECKLIST`) live in `seed.js`. Changing their order or values changes pipeline order, badge colours (the `TONE` map in `ui.jsx`) and stage colours (`.s0`–`.s5` in CSS).
- Dates are ISO `YYYY-MM-DD` strings. They are compared as strings (`a.due < today()`) and displayed with `fmtDate`.

## Gotchas

- **Schema changes:** if you change the shape of persisted data, bump the `KEY` in `store.jsx`. Otherwise existing browsers load stale state that doesn't match. During development, the sidebar's "Reset demo data" button reseeds.
- **Seed data:** `seed()` uses a seeded RNG (`rng(20261201)`), so record structure and ids are deterministic. Dates, however, are relative to the current day.
- **Floor plan:** `seed.js` holds the geometry (`PLAN`, `SLOTS`, in a 1000×460 viewBox, 5 rooms above and 5 below a corridor). Each floor supports at most 10 rooms; adding more means adding slots.
- **Project switching:** `<main key={state.projectId}>` in `Layout.jsx` remounts the page when the project changes. That is how page-local filter state resets, so don't remove the key.
- **Forms:** `FormModal` is config-driven (`fields: [{name, label, type: 'text'|'date'|'select'|'textarea', options, required, full}]`). Prefer it over writing new forms.
- **Responsive breakpoints** are at 1180px, 860px and 560px. At ≤860px the sidebar becomes a horizontal scrolling top bar. Wide tables need a `.table-wrap` or `.scroll-x` wrapper so the page itself doesn't scroll sideways.
- **Branding:** the product is inspired by Freight Train's FitUp/QCView but must keep its own name and branding. Don't copy their names, logos or copy.

## GitHub Pages

- `vite.config.js` sets `base: './'` so asset URLs are relative. The build works at a domain root (Docker) and under `/<repo>/` (Pages). Keep it, and keep `HashRouter`: switching to `BrowserRouter` breaks deep links on Pages, which has no SPA fallback.
- Reference static assets through imports or `public/` with relative paths, never absolute `/foo.png`.
- `.github/workflows/deploy.yml` runs `npm ci && npm run build` and publishes `dist/` on push to `main`. `public/.nojekyll` disables Jekyll processing.

## Docker

- `Dockerfile` is a two-stage build. A `node:20-alpine` stage runs `npm ci && npm run build`. The final stage is `nginx:1.27-alpine`, serving `dist/` on port **8080** (about 50 MB).
- `nginx.conf`:
  - SPA fallback to `index.html`.
  - gzip compression.
  - `/assets/*` (hashed files) get `Cache-Control: public, max-age=31536000, immutable`; `index.html` gets `no-cache`.
  - `GET /healthz` returns `ok` and is used by the image's `HEALTHCHECK`.
- `.dockerignore` excludes `node_modules` and `dist`. The build relies on `package-lock.json`, so commit it whenever dependencies change.
- The container is stateless because all user data is in the browser. Adding a backend would mean a new service in `docker-compose.yml` and replacing the localStorage layer in `store.jsx`.
