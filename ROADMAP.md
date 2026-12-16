# Roadmap: oscarhickman.github.io

Live at https://oscarhickman.github.io (deployed on push to `main` via `.github/workflows/deploy.yml`). Completed architecture, cosmic-web catalogue build (`webgal` `12564157`), quality checks, and standing content guards: `achievements.md` and `AGENTS.md`.

## 1. Engineering & deployment

- **Owner's check of the galaxy background on real hardware:** every automated check runs without a GPU, where the background is now switched off (see `AGENTS.md`), so its look, frame rate and the 1 s delayed start have only been seen in software rendering with a faked GPU name. Look at https://oscarhickman.github.io on a laptop and a phone; if it is off on a device that has a GPU, its WebGL renderer name (https://webglreport.com) may be matching the software-renderer list in `src/logics/cosmic-web-renderer.ts`.
- **Cosmic-history loop (2026-12-16, owner's request: 20 s forward with a z label, 5 s pause, back, repeat):** built in `src/logics/cosmic-timeline.ts`. **Provisional choices, owner to check on real hardware:** paced evenly in the growth factor D, easing only into and out of the z = 0 hold (owner, 2026-12-16: start at z = 10, D = 0.12, ~480 Myr, and turn there without waiting), so z = 3 is reached at ~2.4 s and z = 1 at ~6.7 s; the label (`z = …`, whole numbers from 10, one decimal below) sits beside the ⓘ button; dots shrink with the cosmic-average stellar-mass growth (Madau & Dickinson 2014), the same factor for every galaxy, so the high-redshift end of each run is dim. A per-galaxy stellar-mass history would need a new COSMA extraction (main-progenitor masses at several snapshots) and has not been staged.

## 2. Upcoming paper & public-software release updates

- **Add preprints to `src/data/publications.ts` once live on arXiv:** add each paper (title, authors, venue status, `arxiv` ID, plain-language summary, BibTeX) strictly after its arXiv posting goes live, following the `arXiv:2611.13083` entry format. _Checked 2026-12-16: `PAPERS.md` records only P1 (2611.13083) as posted, and it is listed; nothing to add._
- **Update `src/data/projects.ts` as companion packages release publicly:** add newly public open-source packages only after their GitHub repositories are public, and keep `SaUCE`, `galform_execution`, `galform_analysis` and `diffcmb` descriptions aligned with new releases. _2026-12-16: `diffcmb` added (owner approved). `thesis-themes` (Matplotlib styles) and the personal/BSc repos stay off as not research software._

## 3. Talks, academic milestones & owner decisions

- **End of January 2027 — Flatiron CCA visit (`pages/index.md` & `src/data/talks.ts`):** when the visit starts, add a second line under the home-page lead (styled like `.lead` at normal text size): _"Visiting researcher at the Center for Computational Astrophysics, Flatiron Institute, New York"_ with dates (switch to past tense or remove after the visit), and add booked 2027 US seminars under `"External"` in `talkCategories` (which then leads `/talks`).
- **Ella Bryant Prize link (`pages/index.md`):** link `"Ella Bryant Prize"` once the Durham Physics department publishes this year's prize winners page. _Checked 2026-12-16: no such page found (web search; department news lists other 2026 awards only)._
