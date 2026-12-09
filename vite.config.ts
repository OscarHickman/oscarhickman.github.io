import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { basename, dirname, resolve } from 'node:path'
import MarkdownItShiki from '@shikijs/markdown-it'
import { transformerNotationDiff, transformerNotationHighlight, transformerNotationWordHighlight } from '@shikijs/transformers'
import { rendererRich, transformerTwoslash } from '@shikijs/twoslash'
import Vue from '@vitejs/plugin-vue'
import fs from 'fs-extra'
import matter from 'gray-matter'
import anchor from 'markdown-it-anchor'
import GitHubAlerts from 'markdown-it-github-alerts'
import LinkAttributes from 'markdown-it-link-attributes'
import MarkdownItMagicLink from 'markdown-it-magic-link'
// @ts-expect-error missing types
import TOC from 'markdown-it-table-of-contents'
import sharp from 'sharp'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/vite'
import Components from 'unplugin-vue-components/vite'
import Markdown from 'unplugin-vue-markdown/vite'
import { VueRouterAutoImports } from 'unplugin-vue-router'
import VueRouter from 'unplugin-vue-router/vite'
import { defineConfig } from 'vite'
import Inspect from 'vite-plugin-inspect'
import Exclude from 'vite-plugin-optimize-exclude'
import SVG from 'vite-svg-loader'
import { slugify } from './scripts/slugify'

const promises: Promise<any>[] = []

const ogSVg = fs.readFileSync('./scripts/og-template.svg', 'utf-8')
// Generated images are cached on disk, so key them by template to regenerate when it changes
const ogVersion = createHash('sha256').update(ogSVg).digest('hex').slice(0, 8)

export default defineConfig(({ command }) => ({
  // For GitHub Pages: user/org sites (username.github.io) are served at root; no base path needed.
  base: '/',
  resolve: {
    alias: [
      { find: '~/', replacement: `${resolve(__dirname, 'src')}/` },
    ],
  },
  optimizeDeps: {
    include: [
      'vue',
      'vue-router',
      '@vueuse/core',
      'dayjs',
      'dayjs/plugin/localizedFormat',
    ],
  },
  plugins: [
    UnoCSS(),

    VueRouter({
      extensions: ['.vue', '.md'],
      routesFolder: 'pages',
      // Pages marked `draft: true` get no route, so their URL falls through to the 404 page.
      // The styleguide is a dev-only page.
      exclude: command === 'build' ? [...draftPages(), 'pages/styleguide.vue'] : draftPages(),
      // logs: true,
      extendRoute(route) {
        const path = route.components.get('default')
        if (!path)
          return

        if (!path.includes('projects.md') && path.endsWith('.md')) {
          const { data } = matter(fs.readFileSync(path, 'utf-8'))
          route.addToMeta({
            frontmatter: data,
          })
        }
      },
    }),

    Vue({
      include: [/\.vue$/, /\.md$/],
    }),

    Markdown({
      wrapperComponent: 'WrapperPost',
      wrapperClasses: (id, code) => code.includes('@layout-full-width')
        ? ''
        : 'prose m-auto slide-enter-content',
      headEnabled: true,
      exportFrontmatter: false,
      exposeFrontmatter: false,
      exposeExcerpt: false,
      markdownItOptions: {
        quotes: '""\'\'',
      },
      async markdownItSetup(md) {
        md.use(await MarkdownItShiki({
          themes: {
            dark: 'vitesse-dark',
            light: 'vitesse-light',
          },
          defaultColor: false,
          cssVariablePrefix: '--s-',
          transformers: [
            transformerTwoslash({
              explicitTrigger: true,
              renderer: rendererRich(),
            }),
            transformerNotationDiff(),
            transformerNotationHighlight(),
            transformerNotationWordHighlight(),
          ],
        }))

        md.use(anchor, {
          slugify,
          permalink: anchor.permalink.linkInsideHeader({
            symbol: '#',
            // Hidden from screen readers, so also kept out of the tab order
            renderAttrs: () => ({ 'aria-hidden': 'true', 'tabindex': '-1' }),
          }),
        })

        md.use(LinkAttributes, {
          matcher: (link: string) => /^https?:\/\//.test(link),
          attrs: {
            target: '_blank',
            rel: 'noopener',
          },
        })

        md.use(TOC, {
          includeLevel: [1, 2, 3, 4],
          slugify,
          containerHeaderHtml: '<div class="table-of-contents-anchor"><div class="i-ri-menu-2-fill" /></div>',
        })

        md.use(MarkdownItMagicLink, {
          linksMap: {
          },
          imageOverrides: [],
        })

        md.use(GitHubAlerts)
      },
      frontmatterPreprocess(frontmatter, options, id, defaults) {
        (() => {
          if (!id.endsWith('.md'))
            return

          // oscarhickman.io/.me are not registered/resolving yet - use the live
          // GitHub Pages user-site domain (served at root) until a real custom domain is set up
          const hostBase = process.env.USE_CUSTOM_DOMAIN === '1'
            ? 'https://oscarhickman.io'
            : 'https://oscarhickman.github.io'

          const route = basename(id, '.md')

          if (!frontmatter.image && frontmatter.title) {
            const path = `og/${ogVersion}/${route}.png`
            const subtitle = route === 'index'
              ? 'Institute for Computational Cosmology, Durham University'
              : 'Oscar Hickman'
            promises.push(
              fs.existsSync(`${id.slice(0, -3)}.png`)
                ? fs.copy(`${id.slice(0, -3)}.png`, `public/${path}`)
                : generateOg(frontmatter.title!.replace(/\s-\s.*$/, '').trim(), subtitle, `public/${path}`),
            )
            frontmatter.image = `${hostBase}/${path}`
          }
          else if (frontmatter.image?.startsWith('/')) {
            // Relative image paths aren't valid for og:image/twitter:image - crawlers need an absolute URL
            frontmatter.image = `${hostBase}${frontmatter.image}`
          }

          const idx = id.replace(/\\/g, '/').indexOf('/pages/')
          let routePath = idx >= 0 ? id.slice(idx + '/pages/'.length).replace(/\.md$/, '') : ''
          routePath = routePath === 'index' ? '' : routePath.replace(/\/index$/, '')
          if (!routePath.startsWith('['))
            frontmatter.canonicalUrl = `${hostBase}/${routePath}`.replace(/\/$/, '') || hostBase

          if (routePath === '') {
            frontmatter.personSchema = JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              'name': 'Oscar Hickman',
              'url': hostBase,
              'jobTitle': 'PhD student in cosmology',
              'affiliation': {
                '@type': 'CollegeOrUniversity',
                'name': 'Durham University, Institute for Computational Cosmology',
              },
              'identifier': {
                '@type': 'PropertyValue',
                'propertyID': 'ORCID',
                'value': '0009-0003-1797-686X',
              },
              'award': 'Ella Bryant Prize, Department of Physics, Durham University (2026)',
              'sameAs': [
                'https://orcid.org/0009-0003-1797-686X',
                'https://scholar.google.com/citations?user=vhwhDgEAAAAJ',
                'https://arxiv.org/search/astro-ph?searchtype=author&query=Hickman,+O+J',
                'https://github.com/OscarHickman',
                'https://www.linkedin.com/in/oscarhickman',
                'https://www.strava.com/athletes/36376289',
              ],
            })
          }
        })()
        const head = defaults(frontmatter, options)
        if (frontmatter.canonicalUrl) {
          head.link = [...(head.link || []), { rel: 'canonical', href: frontmatter.canonicalUrl }]
          head.meta = [...(head.meta || []), { property: 'og:url', content: frontmatter.canonicalUrl }]
        }
        if (frontmatter.personSchema) {
          head.script = [...(head.script || []), { type: 'application/ld+json', innerHTML: frontmatter.personSchema }]
        }
        return { head, frontmatter }
      },
    }),

    AutoImport({
      imports: [
        'vue',
        VueRouterAutoImports,
        '@vueuse/core',
      ],
    }),

    Components({
      extensions: ['vue', 'md'],
      dts: true,
      include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
      resolvers: [
        IconsResolver({
          componentPrefix: '',
        }),
      ],
    }),

    Inspect(),

    Icons({
      defaultClass: 'inline',
      defaultStyle: 'vertical-align: sub;',
    }),

    SVG({
      svgo: false,
      defaultImport: 'url',
    }),

    Exclude(),

    {
      name: 'await',
      async closeBundle() {
        await Promise.all(promises)
      },
    },
  ],

  build: {
    rollupOptions: {
      onwarn(warning, next) {
        if (warning.code !== 'UNUSED_EXTERNAL_IMPORT')
          next(warning)
      },
    },
  },

  ssgOptions: {
    formatting: 'minify',
  },
}))

function draftPages() {
  return fs.readdirSync('pages')
    .filter(f => f.endsWith('.md'))
    .map(f => `pages/${f}`)
    .filter(f => matter(fs.readFileSync(f, 'utf-8')).data.draft)
}

function escapeXml(text: string) {
  return text.replace(/[<>&'"]/g, c => `&#${c.charCodeAt(0)};`)
}

// Always regenerate (it's cheap) so a changed title or subtitle never ships a stale card
async function generateOg(title: string, subtitle: string, output: string) {
  await fs.mkdir(dirname(output), { recursive: true })
  // breakline every 30 chars
  const lines = title.trim().split(/(.{0,30})(?:\s|$)/g).filter(Boolean)

  const data: Record<string, string> = {
    line1: escapeXml(lines[0] || ''),
    line2: escapeXml(lines[1] || ''),
    subtitle: escapeXml(subtitle),
  }
  const svg = ogSVg.replace(/\{\{([^}]+)\}\}/g, (_, name) => data[name] || '')

  console.log(`Generating ${output}`)
  try {
    await sharp(Buffer.from(svg))
      .resize(1200, 630)
      .png()
      .toFile(output)
  }
  catch (e) {
    console.error('Failed to generate og image', e)
  }
}
