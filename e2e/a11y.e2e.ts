import { createRequire } from 'node:module'
import { expect, test } from '@playwright/test'
import { sitemapRoutes } from './routes'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const routes = [...sitemapRoutes(), '/this-page-does-not-exist']

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`axe, ${scheme} theme`, () => {
    test.use({ colorScheme: scheme })

    for (const route of routes) {
      test(route, async ({ page }) => {
        await page.goto(route, { waitUntil: 'networkidle' })
        await page.addScriptTag({ path: axePath })
        const violations = await page.evaluate(async () => {
          // @ts-expect-error injected by addScriptTag
          const result = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })
          return result.violations.map((v: any) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n: any) => n.target.join(' ')).join('\n    ')}`)
        })
        expect(violations, violations.join('\n')).toEqual([])
      })
    }
  })
}
