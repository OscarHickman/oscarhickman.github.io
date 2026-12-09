import fs from 'node:fs'

// Every public route, read from the built sitemap so new pages are covered automatically
export function sitemapRoutes(): string[] {
  const xml = fs.readFileSync('dist/sitemap.xml', 'utf-8')
  return [...xml.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)?<\/loc>/g)].map(m => m[1] || '/')
}

export const KEY_ROUTES = ['/', '/papers', '/talks', '/projects']
