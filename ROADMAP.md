# Roadmap: oscarhickman.github.io

Live at https://oscarhickman.github.io (deployed on push to `main` via `.github/workflows/deploy.yml`; active feature branch `feat/real-galaxy-background`). Completed architecture, cosmic-web catalogue build (`webgal` `12564157`), quality checks, and standing content guards: `achievements.md` and `AGENTS.md`.

## 1. Engineering & deployment

- **Merge `feat/real-galaxy-background` into `main`:** lands the real GALFORM LC16 Planck-Millennium 3D galaxy background (`public/cosmic-web/galaxies-{1,2}.bin` and `CosmicWebInfo.vue`) and the NProgress ARIA fix (`51a7446`); verify `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e` (refreshing visual screenshot baselines if needed), and live GitHub Pages deployment.
- **Verify GitHub Actions `quality.yml` Lighthouse step:** `pnpm lighthouse` passes locally (`0` assertion failures on `2026-12-15`) and CI `axe`/screenshot steps pass, while run `48205962727` failed in CI with an empty log (re-check CI after `51a7446`; if still failing, `gh run download <run-id> -n quality-reports` and inspect `.lighthouseci/assertion-results.json`).

## 2. Upcoming paper & public-software release updates

- **Add preprints to `src/data/publications.ts` once live on arXiv:** add each paper (title, authors, venue status, `arxiv` ID, plain-language summary, BibTeX) strictly after its arXiv posting goes live, following the `arXiv:2611.13083` entry format.
- **Update `src/data/projects.ts` as companion packages release publicly:** add newly public open-source packages only after their GitHub repositories are public, and keep `SaUCE`, `galform_execution`, and `galform_analysis` descriptions aligned with new releases.

## 3. Talks, academic milestones & owner decisions

- **15 January 2027 Durham FLAT talk (`src/data/talks.ts`):** add the room once scheduled.
- **End of January 2027 — Flatiron CCA visit (`pages/index.md` & `src/data/talks.ts`):** when the visit starts, add a second line under the home-page lead (styled like `.lead` at normal text size): _"Visiting researcher at the Center for Computational Astrophysics, Flatiron Institute, New York"_ with dates (switch to past tense or remove after the visit), and add booked 2027 US seminars under `"External"` in `talkCategories` (which then leads `/talks`).
- **Ella Bryant Prize link (`pages/index.md`):** link `"Ella Bryant Prize"` once the Durham Physics department publishes this year's prize winners page.
- **Owner's call:** trim the May 2026 FLAT talk abstract (`src/data/talks.ts`) to match site tone; review Strava privacy zones (linked in nav bar and JSON-LD).
