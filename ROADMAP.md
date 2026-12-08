# Roadmap: oscarhickman.github.io

## Resume here

- Live at https://oscarhickman.github.io. GitHub Actions (`.github/workflows/deploy.yml`) deploys every push to `main`. The last deploy was `cd051ef`; later local commits are not pushed yet (check `git log origin/main..HEAD`).
- The design system is built: tokens, UI primitives in `src/components/ui/`, the page layouts, motion and accessibility work. `docs/DESIGN.md` is the reference.
- Content rules: list only public repos and public papers (see `AGENTS.md`). Write the email as "at", with no mailto. `/photos` stays hidden with `draft: true`. The home page does not mention CMB lensing maps.

## Open actions

Owner's call:

- Trim the FLAT talk abstract (`src/data/talks.ts`) to match the tone of the rest of the site.
- Strava privacy zones (the link is in the nav bar and the JSON-LD).

Marked done in the old design plan, but not found in the repo:

- Run axe-core against every route in CI (`axe-core` is installed, but no test or workflow step uses it).
- Add a Lighthouse budget to CI (Performance ≥ 95, Accessibility / Best Practices / SEO 100, CLS < 0.05).
- Add a dev-only `/styleguide` route that shows every token, type step and component state.
- Add a lint rule that bans raw hex, px and ms values in `src/components/**` (there are no raw hex values today, but nothing enforces it).
- Add snapshot tests for the UI primitives and Playwright visual-regression tests on the key routes.
