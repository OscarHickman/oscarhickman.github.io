import { expect, test } from '@playwright/test'
import { KEY_ROUTES } from './routes'

// Screenshot baselines live in e2e/__screenshots__. After an intended visual change,
// regenerate them with `pnpm test:e2e --update-snapshots` and review the new images.
for (const route of KEY_ROUTES) {
  test(`looks the same: ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const name = route === '/' ? 'home' : route.slice(1)
    // The cosmic-web background is drawn with WebGL, which varies between GPUs and drivers, so it is
    // hidden, along with its info button
    await page.addStyleTag({ content: '.cosmic-web, .cosmic-info { display: none !important; }' })
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true })
  })
}
