<script setup lang="ts">
// Dev-only page: every design token and UI primitive on one screen, so drift is easy to spot.
// vite.config.ts leaves this page out of production builds.
import { useHead } from '@unhead/vue'
import Card from '~/components/ui/Card.vue'
import Link from '~/components/ui/Link.vue'
import Meta from '~/components/ui/Meta.vue'
import Section from '~/components/ui/Section.vue'
import Tag from '~/components/ui/Tag.vue'

const colours = ['bg', 'bg-raised', 'bg-sunken', 'fg', 'fg-muted', 'fg-subtle', 'border', 'border-strong', 'accent', 'accent-hover', 'accent-muted', 'focus']
const spectral = ['o', 'b', 'a', 'f', 'g', 'k', 'm']
const spaces = Array.from({ length: 12 }, (_, i) => i + 1)
const typeSteps = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']
const radii = ['sm', 'md', 'lg', 'full']
const elevations = ['e-1', 'e-2']
const fonts = ['display', 'text', 'mono']

useHead({ title: 'Styleguide', meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="prose m-auto styleguide">
    <h1>Styleguide</h1>
    <p>Dev only. Every token and UI primitive, drawn from <code>src/styles/tokens.css</code> and <code>src/components/ui/</code>. Toggle the theme to check both palettes.</p>

    <Section title="Colour" first>
      <div class="grid-swatches">
        <div v-for="c in colours" :key="c" class="swatch">
          <div class="chip" :style="{ background: `var(--${c})` }" />
          <code>--{{ c }}</code>
        </div>
      </div>
    </Section>

    <Section title="Spectral ramp">
      <div class="grid-swatches">
        <div v-for="s in spectral" :key="s" class="swatch">
          <div class="chip" :style="{ background: `var(--spec-${s})` }" />
          <code>--spec-{{ s }}</code>
        </div>
      </div>
    </Section>

    <Section title="Typefaces">
      <p v-for="f in fonts" :key="f" :style="{ fontFamily: `var(--font-${f})` }">
        <code>--font-{{ f }}</code> The universe is lumpy on small scales. 0123456789 ΛCDM σ₈
      </p>
    </Section>

    <Section title="Type scale">
      <p v-for="t in typeSteps" :key="t" class="type-step" :style="{ fontSize: `var(--t-${t})` }">
        <code>--t-{{ t }}</code> Galaxy clustering
      </p>
    </Section>

    <Section title="Spacing">
      <div v-for="n in spaces" :key="n" class="space-row">
        <code>--s-{{ n }}</code>
        <div class="space-bar" :style="{ width: `var(--s-${n})` }" />
      </div>
    </Section>

    <Section title="Radius and elevation">
      <div class="grid-swatches">
        <div v-for="r in radii" :key="r" class="swatch">
          <div class="chip box" :style="{ borderRadius: `var(--r-${r})` }" />
          <code>--r-{{ r }}</code>
        </div>
        <div v-for="e in elevations" :key="e" class="swatch">
          <div class="chip box" :style="{ boxShadow: `var(--${e})` }" />
          <code>--{{ e }}</code>
        </div>
      </div>
    </Section>

    <Section title="Motion">
      <p>Hover each box: <code>--dur-fast</code> and <code>--dur-slow</code>, both on <code>--ease</code>.</p>
      <div class="grid-swatches">
        <div class="swatch">
          <div class="chip box motion fast" />
          <code>--dur-fast</code>
        </div>
        <div class="swatch">
          <div class="chip box motion slow" />
          <code>--dur-slow</code>
        </div>
      </div>
    </Section>

    <Section title="Primitives">
      <h3>Card</h3>
      <div class="grid-cards">
        <Card>Plain card</Card>
        <Card href="/papers">
          Internal link card
        </Card>
        <Card href="https://example.com">
          External link card
        </Card>
      </div>

      <h3>Tag</h3>
      <p class="row">
        <Tag>Rust</Tag> <Tag>Python</Tag> <Tag>GALFORM</Tag>
      </p>

      <h3>Link</h3>
      <p class="row">
        <Link href="/talks">
          Internal link
        </Link>
        <Link href="https://arxiv.org">
          External link
        </Link>
      </p>

      <h3>Meta</h3>
      <Meta id="arXiv:2611.13083" date="2026" venue="Submitted to MNRAS" />

      <h3>Focus</h3>
      <p>Tab through this page: every link and card should show the <code>--focus</code> ring.</p>
    </Section>
  </div>
</template>

<style scoped>
.grid-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: var(--s-4);
}

.swatch {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  font-size: var(--t-xs);
}

.chip {
  height: var(--s-12);
  border: var(--hairline) solid var(--border);
  border-radius: var(--r-md);
}

.box {
  background: var(--bg-raised);
}

.motion {
  transition: transform var(--dur-fast) var(--ease);
}

.motion.slow {
  transition-duration: var(--dur-slow);
}

.motion:hover {
  transform: translateY(calc(-1 * var(--s-2)));
}

.type-step {
  margin: var(--s-2) 0;
  line-height: var(--lh-snug);
}

.space-row {
  display: flex;
  align-items: center;
  gap: var(--s-4);
  margin: var(--s-1) 0;
}

.space-row code {
  width: var(--s-12);
}

.space-bar {
  height: var(--s-3);
  background: var(--accent);
  border-radius: var(--r-sm);
}

.grid-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: var(--s-4);
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-4);
}
</style>
