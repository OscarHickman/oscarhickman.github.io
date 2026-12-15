# Roadmap: oscarhickman.github.io

## Resume here

- Live at https://oscarhickman.github.io. GitHub Actions (`.github/workflows/deploy.yml`) deploys every push to `main`. The last push was `d5107db`; later local commits are not pushed yet (check `git log origin/main..HEAD`).
- The design system is built: tokens, UI primitives in `src/components/ui/`, the page layouts, motion and accessibility work. `docs/DESIGN.md` is the reference, and `/styleguide` (dev server only) shows every token and primitive.
- Checks: `pnpm test` (unit tests, primitive markup snapshots, the raw-value lint rule), `pnpm test:e2e` after `pnpm build` (axe on every route in both themes, screenshots of the key routes), `pnpm lighthouse` (budget in `lighthouserc.json`). `.github/workflows/quality.yml` runs all of them on each push, without blocking deploys.
- Content rules: list only public repos and public papers (see `AGENTS.md`). Write the email as "at", with no mailto. `/photos` stays hidden with `draft: true`. The home page does not mention CMB lensing maps.

## Open actions

Owner's call:

- Trim the FLAT talk abstract (`src/data/talks.ts`) to match the tone of the rest of the site.
- Strava privacy zones (the link is in the nav bar and the JSON-LD).

- Once the Physics department lists this year's prize winners, link "Ella Bryant Prize" on the home page to that page.
- At the end of January 2027, when the Flatiron CCA visit starts, add a second line under the lead on the home page, set like the lead but at normal text size: "Visiting researcher at the Center for Computational Astrophysics, Flatiron Institute, New York" with the dates. Take it down or put it in the past tense once the visit ends.
- As the 2027 US seminars are booked, add them to `talkCategories` under "External" in `src/data/talks.ts`. That section then leads `/talks`.
- Add preprints to `src/data/publications.ts` only once they are on arXiv.
- The 15 January 2027 FLAT talk is listed without a room; add it once it is known.

Engineering:

- The Lighthouse step fails in `quality.yml` on GitHub (first run, 48205962727) but passes locally; the axe and screenshot steps pass on GitHub. Cause not yet known: the log came back empty. Next check: `gh run download 48205962727 -n quality-reports`, then read `.lighthouseci/assertion-results.json`.
