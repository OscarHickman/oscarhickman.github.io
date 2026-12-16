# Roadmap: oscarhickman.github.io

Live at https://oscarhickman.github.io (deployed on push to `main` via `.github/workflows/deploy.yml`). Completed architecture, cosmic-web catalogue build (`webgal` `12564157`), quality checks, and standing content guards: `achievements.md` and `AGENTS.md`.

## 1. Engineering & deployment

- **Owner's check of the galaxy background on real hardware:** every automated check runs without a GPU, where the background is now switched off (see `AGENTS.md`), so its look, frame rate and the 1 s delayed start have only been seen in software rendering with a faked GPU name. Look at https://oscarhickman.github.io on a laptop and a phone; if it is off on a device that has a GPU, its WebGL renderer name (https://webglreport.com) may be matching the software-renderer list in `src/logics/cosmic-web-renderer.ts`.

## 2. Upcoming paper & public-software release updates

- **Add preprints to `src/data/publications.ts` once live on arXiv:** add each paper (title, authors, venue status, `arxiv` ID, plain-language summary, BibTeX) strictly after its arXiv posting goes live, following the `arXiv:2611.13083` entry format. _Checked 2026-12-16: `PAPERS.md` records only P1 (2611.13083) as posted, and it is listed; nothing to add._
- **Update `src/data/projects.ts` as companion packages release publicly:** add newly public open-source packages only after their GitHub repositories are public, and keep `SaUCE`, `galform_execution`, and `galform_analysis` descriptions aligned with new releases. _Checked 2026-12-16 (`gh repo list --visibility public`):_ `diffcmb` (differentiable CMB inference) is now public but is **not listed**. **Provisional:** left off, because the owner removed the CMB-lensing sentence from the home page on 2026-11-29 (`cd051ef`); add it to `projects.ts` if that was only about the home page. `thesis-themes` (Matplotlib styles) and the personal/BSc repos stay off as not research software.

## 3. Talks, academic milestones & owner decisions

- **15 January 2027 Durham FLAT talk (`src/data/talks.ts`):** add the room once scheduled. _Checked 2026-12-16: the owner's calendar has the talk (Fri 15 Jan, 13:00) but no room._
- **End of January 2027 — Flatiron CCA visit (`pages/index.md` & `src/data/talks.ts`):** when the visit starts, add a second line under the home-page lead (styled like `.lead` at normal text size): _"Visiting researcher at the Center for Computational Astrophysics, Flatiron Institute, New York"_ with dates (switch to past tense or remove after the visit), and add booked 2027 US seminars under `"External"` in `talkCategories` (which then leads `/talks`).
- **Ella Bryant Prize link (`pages/index.md`):** link `"Ella Bryant Prize"` once the Durham Physics department publishes this year's prize winners page. _Checked 2026-12-16: no such page found (web search; department news lists other 2026 awards only)._
- **Provisional, owner to approve:** the May 2026 FLAT talk abstract (`src/data/talks.ts`) is rewritten in the site's plain style (same content; "for the first time" dropped). Revert with `git revert` of that commit if the original wording should stay.
- **Owner's call:** review Strava privacy zones (linked in nav bar and JSON-LD); this is a Strava account setting, not in the repo.
