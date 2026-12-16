<script setup lang="ts">
import { cosmicWebRedshift, isCosmicWebDrawn } from '~/logics'

// Explains the background: what the dots are, where they come from, and how
// the animation is made. Non-modal: the page stays usable behind it. Beside
// the button, the redshift the animation is showing.

// Must match public/cosmic-web/*.bin (see scripts/cosmic-web/pack_catalogue.py)
const DESKTOP_COUNT = '148,529'
const MOBILE_COUNT = '60,000'
const MASS_CUT = '4.4 × 10⁹'
const REGION = 'The flight goes through a cube 310 Mpc across, cut from the simulation\'s 800 Mpc box around its most massive galaxy and repeated to fill space, so you will see seams where copies meet.'
const open = ref(false)
const button = useTemplateRef<HTMLButtonElement>('button')
const panel = useTemplateRef<HTMLElement>('panel')

function close(returnFocus = true) {
  if (!open.value)
    return
  open.value = false
  if (returnFocus)
    button.value?.focus()
}

function toggle() {
  if (open.value) {
    close()
    return
  }
  open.value = true
  nextTick(() => panel.value?.focus())
}

onKeyStroke('Escape', () => close())
onClickOutside(panel, () => close(false), { ignore: [button] })
</script>

<template>
  <div v-if="isCosmicWebDrawn" class="cosmic-info print:hidden">
    <Transition name="fade">
      <section
        v-if="open"
        id="cosmic-info-panel"
        ref="panel"
        class="cosmic-info-panel"
        role="dialog"
        aria-labelledby="cosmic-info-title"
        tabindex="-1"
      >
        <div class="cosmic-info-head">
          <h2 id="cosmic-info-title">
            The background
          </h2>
          <button type="button" class="cosmic-info-close" aria-label="Close" @click="close()">
            <div i-ri-close-line />
          </button>
        </div>
        <p>
          Each dot is a simulated galaxy today, at the position the simulation gives it, and its size follows
          the galaxy's mass in stars (the radius grows as the cube root of the mass, the way a halo's size grows
          with its mass). Galaxies shine brighter where they crowd together, so groups, clusters and the
          filaments between them stand out.
        </p>
        <p>
          The galaxies come from the GALFORM galaxy-formation model, in its LC16 version
          (<a href="https://doi.org/10.1093/mnras/stw1888" target="_blank" rel="noopener noreferrer">Lacey et al. 2016</a>),
          run on the Planck-Millennium dark-matter simulation
          (<a href="https://doi.org/10.1093/mnras/sty3427" target="_blank" rel="noopener noreferrer">Baugh et al. 2019</a>).
          {{ REGION }} Shown are the {{ DESKTOP_COUNT }} galaxies in it heavier than {{ MASS_CUT }} solar masses;
          phones show the heaviest {{ MOBILE_COUNT }}.
        </p>
        <p>
          The animation runs through cosmic history on a loop. Over 20 seconds the galaxies move from where they
          were at redshift <em>z</em> = 20, about 180 million years after the Big Bang and close to where their
          matter began (its <em>Lagrangian</em> position), to where they are today (<em>z</em> = 0). They stay
          there for 5 seconds, then run back in time. The <em>z</em> beside the ⓘ button is the redshift at
          each moment.
        </p>
        <p>
          Each galaxy moves in a straight line through two points the simulation gives: where it is today, and
          where its halo's earliest resolved ancestor was in the merger trees, typically about 500 million years
          after the Big Bang. Straight-line motion is the Zel'dovich approximation, which holds early on, so the
          positions in between are approximate. The redshift follows from the linear growth of structure in the
          simulation's cosmology.
        </p>
        <p>
          The galaxies also gain stars as they go. The catalogue has only today's masses, so every dot is shrunk
          by the same cosmic average: the share of today's stars that had formed by then, from the measured
          history of star formation
          (<a href="https://doi.org/10.1146/annurev-astro-081811-125615" target="_blank" rel="noopener noreferrer">Madau &amp; Dickinson 2014</a>).
          Half had formed by <em>z</em> = 1.3, about a tenth by <em>z</em> = 3 and under one per cent by
          <em>z</em> = 6, so the early universe looks nearly empty. Real galaxies differ from the average: the
          most massive built up their stars earliest.
        </p>
      </section>
    </Transition>
    <div class="cosmic-info-bar">
      <span v-if="cosmicWebRedshift !== null" class="cosmic-redshift" aria-hidden="true"><em>z</em> = {{ cosmicWebRedshift }}</span>
      <button
        ref="button"
        type="button"
        class="cosmic-info-button"
        :aria-expanded="open"
        aria-controls="cosmic-info-panel"
        aria-label="About the background"
        title="About the background"
        @click="toggle"
      >
        <div i-ri-information-line />
      </button>
    </div>
  </div>
</template>

<style scoped>
.cosmic-info {
  position: fixed;
  right: max(var(--s-4), env(safe-area-inset-right));
  bottom: max(var(--s-4), env(safe-area-inset-bottom));
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--s-2);
}

.cosmic-info-bar {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

/* Fixed-width digits, so the label does not jitter as the redshift counts down */
.cosmic-redshift {
  padding: var(--s-1) var(--s-3);
  font-family: var(--font-mono);
  font-size: var(--t-xs);
  font-variant-numeric: tabular-nums;
  color: var(--fg-muted);
  background: var(--bg-raised);
  border: var(--hairline) solid var(--border);
  border-radius: var(--r-full);
  box-shadow: var(--e-1);
  opacity: 0.8;
  pointer-events: none;
  user-select: none;
}

.cosmic-info-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--s-8);
  height: var(--s-8);
  font-size: var(--t-lg);
  color: var(--fg-muted);
  background: var(--bg-raised);
  border: var(--hairline) solid var(--border);
  border-radius: var(--r-full);
  box-shadow: var(--e-1);
  opacity: 0.8;
  transition:
    color var(--dur-fast) var(--ease),
    opacity var(--dur-fast) var(--ease);
}

.cosmic-info-button:hover,
.cosmic-info-button[aria-expanded='true'] {
  color: var(--fg);
  opacity: 1;
}

.cosmic-info-panel {
  width: min(24rem, calc(100vw - 2 * var(--s-4)));
  max-height: calc(100vh - 6rem);
  overflow-y: auto;
  padding: var(--s-4) var(--s-5);
  font-size: var(--t-sm);
  line-height: var(--lh-snug);
  color: var(--fg-muted);
  background: var(--bg-raised);
  border: var(--hairline) solid var(--border);
  border-radius: var(--r-lg);
  box-shadow: var(--e-2);
}

.cosmic-info-panel:focus {
  outline: none;
}

.cosmic-info-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--s-2);
}

.cosmic-info-panel h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--t-base);
  color: var(--fg);
}

.cosmic-info-panel p {
  margin: 0 0 var(--s-2);
}

.cosmic-info-panel p:last-child {
  margin-bottom: 0;
}

.cosmic-info-panel a {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.cosmic-info-close {
  display: inline-flex;
  color: var(--fg-subtle);
}

.cosmic-info-close:hover {
  color: var(--fg);
}
</style>
