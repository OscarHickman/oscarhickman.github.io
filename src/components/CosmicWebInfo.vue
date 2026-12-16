<script setup lang="ts">
import { isCosmicWebDrawn } from '~/logics'

// Explains the background: what the dots are, where they come from, and how
// the opening animation is made. Non-modal: the page stays usable behind it.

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
          At the start, each galaxy sits where its matter began, before gravity pulled it together (its
          <em>Lagrangian</em> position), then slides in a straight line to where it is today. The starting point
          comes from following the galaxy's halo back through the simulation's merger trees to its earliest
          resolved ancestor, typically about 500 million years after the Big Bang, and running that path back
          to the initial conditions with the Zel'dovich approximation, under which matter moves in straight lines
          early on.
        </p>
      </section>
    </Transition>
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
