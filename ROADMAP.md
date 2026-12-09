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

After the next push:

- Check that the first `quality.yml` run passes. Everything passes locally, but the screenshot baselines in `e2e/__screenshots__/` were made on COSMA, and Ubuntu may render text slightly differently. If only the screenshot tests fail, download the `quality-reports` artifact, check the new images, and commit them as the baselines.
