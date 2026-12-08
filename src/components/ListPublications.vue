<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { publications, venueLabel } from '~/data/publications'

const copiedTitle = ref<string | null>(null)
const expandedBibtex = ref<string | null>(null)

// Group publications by year
const groupedPublications = computed(() => {
  const groups: Record<number, typeof publications> = {}
  for (const pub of publications) {
    if (!groups[pub.year])
      groups[pub.year] = []
    groups[pub.year].push(pub)
  }
  return Object.entries(groups)
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, items]) => ({
      year: Number(year),
      items,
    }))
})

async function copyBibtex(pub: typeof publications[0]) {
  if (!pub.bibtex)
    return
  try {
    await navigator.clipboard.writeText(pub.bibtex)
    copiedTitle.value = pub.title
    setTimeout(() => {
      if (copiedTitle.value === pub.title)
        copiedTitle.value = null
    }, 2000)
  }
  catch (e) {
    console.error('Failed to copy BibTeX', e)
  }
}

// Split the author list so the site owner's name can be set in bold
function authorParts(authors: string) {
  return authors.split(/(Oscar J\. Hickman|Oscar Hickman)/).filter(Boolean).map(text => ({
    text,
    me: /^Oscar (?:J\. )?Hickman$/.test(text),
  }))
}

function toggleBibtex(title: string) {
  expandedBibtex.value = expandedBibtex.value === title ? null : title
}

// Structured data for search engines & academic indexing
if (publications.length) {
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': publications.map(p => ({
            '@type': 'ScholarlyArticle',
            'headline': p.title,
            'name': p.title,
            'author': p.authors.split(',').map(a => ({
              '@type': 'Person',
              'name': a.trim(),
            })),
            'datePublished': String(p.year),
            // Only claim a journal once published; before that, record the status
            ...(p.venue && !p.status ? { publication: { '@type': 'Periodical', 'name': p.venue } } : {}),
            ...(p.venue && p.status ? { creativeWorkStatus: venueLabel(p) } : {}),
            ...(p.arxiv ? { sameAs: `https://arxiv.org/abs/${p.arxiv}` } : {}),
            ...(p.doi ? { identifier: p.doi } : {}),
          })),
        }),
      },
    ],
  })
}
</script>

<template>
  <div class="prose m-auto">
    <p v-if="!publications.length" class="text-[var(--fg-muted)]">
      Coming soon.
    </p>
    <div v-else class="space-y-12">
      <Section
        v-for="group, gIdx in groupedPublications"
        :key="group.year"
        :title="String(group.year)"
        :first="gIdx === 0"
      >
        <div class="space-y-8">
          <article
            v-for="p in group.items"
            :key="p.title"
            class="publication-item"
          >
            <h3 class="pub-title">
              <a
                v-if="p.arxiv || p.doi"
                :href="p.arxiv ? `https://arxiv.org/abs/${p.arxiv}` : `https://doi.org/${p.doi}`"
                target="_blank"
                rel="noopener noreferrer"
              >{{ p.title }}</a>
              <span v-else>{{ p.title }}</span>
            </h3>

            <p class="pub-authors">
              <template v-for="part, i in authorParts(p.authors)" :key="i">
                <strong v-if="part.me">{{ part.text }}</strong>
                <span v-else>{{ part.text }}</span>
              </template>
            </p>

            <p v-if="p.summary" class="pub-summary">
              {{ p.summary }}
            </p>

            <div class="pub-links">
              <span v-if="venueLabel(p)" class="pub-venue">{{ venueLabel(p) }}</span>
              <Link
                v-if="p.arxiv"
                :href="`https://arxiv.org/abs/${p.arxiv}`"
                external
              >
                arXiv:{{ p.arxiv }}
              </Link>
              <Link
                v-if="p.arxiv || p.pdf"
                :href="p.pdf || `https://arxiv.org/pdf/${p.arxiv}`"
                external
              >
                PDF
              </Link>
              <Link
                v-if="p.doi"
                :href="`https://doi.org/${p.doi}`"
                external
              >
                DOI
              </Link>
              <button
                v-if="p.bibtex"
                type="button"
                class="pub-button"
                :aria-expanded="expandedBibtex === p.title"
                @click="toggleBibtex(p.title)"
              >
                BibTeX
              </button>
            </div>

            <div
              v-if="p.bibtex && expandedBibtex === p.title"
              class="pub-bibtex"
            >
              <button
                type="button"
                class="pub-button pub-copy"
                :title="copiedTitle === p.title ? 'Copied' : 'Copy BibTeX to clipboard'"
                @click="copyBibtex(p)"
              >
                {{ copiedTitle === p.title ? 'Copied' : 'Copy' }}
              </button>
              <pre><code>{{ p.bibtex }}</code></pre>
            </div>
          </article>
        </div>
      </Section>
    </div>
  </div>
</template>

<style scoped>
.prose .pub-title {
  margin: 0;
  font-size: var(--t-lg);
  line-height: var(--lh-snug);
  font-weight: 500;
  opacity: 1;
}

.pub-title a {
  color: var(--fg);
  text-decoration: none;
}

.pub-title a:hover {
  color: var(--accent);
}

.prose .pub-authors {
  margin: var(--s-2) 0 0;
  font-size: var(--t-sm);
  color: var(--fg-muted);
}

.pub-authors strong {
  color: var(--fg);
  font-weight: 600;
}

.prose .pub-summary {
  margin: var(--s-3) 0 0;
}

.pub-links {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--s-4);
  row-gap: var(--s-2);
  margin-top: var(--s-3);
  font-family: var(--font-mono);
  font-size: var(--t-xs);
  color: var(--fg-muted);
}

.pub-button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  border-bottom: var(--hairline) solid var(--border);
  padding: 0;
  cursor: pointer;
}

.pub-button:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.pub-bibtex {
  position: relative;
  margin-top: var(--s-3);
  padding: var(--s-3);
  border-radius: var(--r-sm);
  background: var(--bg-sunken);
  border: var(--hairline) solid var(--border);
  overflow-x: auto;
}

.pub-bibtex pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--t-xs);
  line-height: 1.6;
  color: var(--fg-muted);
  background: none;
}

.pub-copy {
  position: absolute;
  top: var(--s-2);
  right: var(--s-3);
  font-family: var(--font-mono);
  font-size: var(--t-xs);
}
</style>
