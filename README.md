# Hallsta — construction quality & activation

A React (Vite) app for managing construction QA/QC and FF&E activation on healthcare projects.

## Modules
- **Dashboard** — inspection pass rate, open/overdue issues, room readiness, FF&E install progress, milestones.
- **Quality (QC)** — inspections and observations by discipline; one-click Pass/Fail; raise an issue from a failed record.
- **FF&E Activation** — furniture, fixtures & equipment tracked from Ordered → Verified, with bulk stage advance and late flags.
- **Readiness Map** — interactive floor plan colored by readiness, open issues or FF&E installed; click a room to tick its turnover checklist.
- **Issues** — drag-and-drop board (Open → In Progress → Ready for Review → Closed) plus list view.
- **Reports & Close-out** — per-room close-out status, CSV exports, print view.

## Run
```
npm install
npm run dev
```
Data is seeded with two demo projects and persisted in `localStorage`; use **Reset demo data** in the sidebar to start over.

## Docker
```
docker compose up --build        # → http://localhost:8080
```
or without Compose:
```
docker build -t hallsta .
docker run --rm -p 8080:8080 hallsta
```
The image is a multi-stage build (Node 20 builds the app, nginx 1.27 serves the static files on port 8080, ~50 MB) with a `/healthz` endpoint for health checks.

## GitHub Pages
The app is fully static and uses `HashRouter`, so it runs on GitHub Pages without changes. `vite.config.js` sets `base: './'` (relative asset URLs), so the same build works under any repo name and in Docker.

`.github/workflows/deploy.yml` builds and deploys on every push to `main` (or manually from the Actions tab). One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site is then served at `https://<user>.github.io/<repo>/`.
