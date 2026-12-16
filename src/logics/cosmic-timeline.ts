/**
 * The clock behind the background's animation: how far the galaxies have grown
 * at each moment of the loop, and what redshift that growth corresponds to.
 *
 * Growth is the linear growth factor D of flat LCDM, normalised to D = 1 today,
 * with the same Omega_m as the simulation (P-Millennium, Planck 2014) and the same
 * formula as scripts/cosmic-web/extract_pmill_lc16.py, which built the paths.
 *
 * Galaxies also gain stars over time. The catalogue only has today's stellar masses, so
 * every galaxy is scaled by the same cosmic average: the fraction of today's stars that
 * had formed by redshift z, from the measured star-formation history of Madau &
 * Dickinson (2014, ARA&A 52, 415, eq. 15). The fraction of mass returned by dying stars
 * multiplies both numerator and denominator, so it cancels.
 */

const OMEGA_M = 0.307

// Growth is tabulated once on a log grid in the scale factor a and inverted by interpolation
const MIN_SCALE_FACTOR = 1e-4
const TABLE_SIZE = 2000

function hubble(a: number): number {
  return Math.sqrt(OMEGA_M / a ** 3 + 1 - OMEGA_M)
}

/** Scale factors (ascending) and their growth factors, with D(a = 1) = 1. */
function growthTable(): { scale: Float64Array, growth: Float64Array } {
  const scale = new Float64Array(TABLE_SIZE)
  const growth = new Float64Array(TABLE_SIZE)
  const start = Math.log(MIN_SCALE_FACTOR)
  const step = -start / (TABLE_SIZE - 1)
  // D(a) is proportional to H(a) times the integral of da / (a H)^3 from 0 to a. In ln a the
  // integrand is 1 / (a^2 H^3); below the grid, matter domination gives the integral in closed form
  const integrand = (a: number) => 1 / (a * a * hubble(a) ** 3)
  let integral = MIN_SCALE_FACTOR ** 2.5 / (2.5 * OMEGA_M ** 1.5)
  let previous = integrand(MIN_SCALE_FACTOR)
  for (let i = 0; i < TABLE_SIZE; i++) {
    const a = Math.exp(start + i * step)
    const value = integrand(a)
    if (i > 0)
      integral += 0.5 * (previous + value) * step
    previous = value
    scale[i] = a
    growth[i] = hubble(a) * integral
  }
  const today = growth[TABLE_SIZE - 1]
  for (let i = 0; i < TABLE_SIZE; i++)
    growth[i] /= today
  scale[TABLE_SIZE - 1] = 1
  return { scale, growth }
}

let table: ReturnType<typeof growthTable> | null = null

function lookup(): ReturnType<typeof growthTable> {
  table ??= growthTable()
  return table
}

/** Linear interpolation of `to` at `x` over the ascending array `from`, clamped at the ends. */
function interpolate(x: number, from: Float64Array, to: Float64Array): number {
  const last = from.length - 1
  if (x <= from[0])
    return to[0]
  if (x >= from[last])
    return to[last]
  let low = 0
  let high = last
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (from[mid] <= x)
      low = mid
    else
      high = mid
  }
  const t = (x - from[low]) / (from[high] - from[low])
  return to[low] + t * (to[high] - to[low])
}

/** Linear growth factor at redshift z, normalised to 1 today. */
export function growthAtRedshift(z: number): number {
  const { scale, growth } = lookup()
  return interpolate(1 / (1 + z), scale, growth)
}

/** Redshift at which the linear growth factor equals `growth` (0 for growth >= 1). */
export function redshiftAtGrowth(growth: number): number {
  const table = lookup()
  return Math.max(1 / interpolate(growth, table.growth, table.scale) - 1, 0)
}

export interface CosmicLoop {
  /** Seconds to run from the earliest moment to today. */
  forwardSeconds: number
  /** Seconds to stay at today. */
  holdSeconds: number
  /** Seconds to run back from today to the earliest moment. */
  backwardSeconds: number
}

/** Full speed at the start, slowing to a stop at the end. */
function easeOut(u: number): number {
  return u * (2 - u)
}

/**
 * How far through cosmic history the loop is at `time` seconds: 0 at the earliest
 * moment, 1 today. It runs forward, holds at today, runs back, then repeats. Only
 * today is a resting point: the run eases into and out of the hold, but turns
 * around at the earliest moment at full speed, without stopping.
 */
export function loopProgress(time: number, loop: CosmicLoop): number {
  const { forwardSeconds, holdSeconds, backwardSeconds } = loop
  const cycle = forwardSeconds + holdSeconds + backwardSeconds
  const t = ((time % cycle) + cycle) % cycle
  if (t < forwardSeconds)
    return easeOut(t / forwardSeconds)
  if (t < forwardSeconds + holdSeconds)
    return 1
  // Mirror image of the forward run: leaves today slowly, arrives at the start at full speed
  return easeOut(1 - (t - forwardSeconds - holdSeconds) / backwardSeconds)
}

// Star-formation history is integrated in ln(1 + z) out to this redshift
const MAX_FORMATION_REDSHIFT = 50
const FORMATION_TABLE_SIZE = 4000

/** Cosmic star-formation rate density, Madau & Dickinson (2014) eq. 15, in Msun / yr / Mpc^3. */
function starFormationRate(z: number): number {
  return 0.015 * (1 + z) ** 2.7 / (1 + ((1 + z) / 2.9) ** 5.6)
}

/** Redshifts (ascending) and the fraction of today's stars formed by each. */
function formationTable(): { redshift: Float64Array, fraction: Float64Array } {
  const redshift = new Float64Array(FORMATION_TABLE_SIZE)
  const fraction = new Float64Array(FORMATION_TABLE_SIZE)
  const step = Math.log(1 + MAX_FORMATION_REDSHIFT) / (FORMATION_TABLE_SIZE - 1)
  // Stars formed between z and z + dz: rate times dt, with dt = d ln(1 + z) / H(z)
  const integrand = (z: number) => starFormationRate(z) / hubble(1 / (1 + z))
  let formed = 0
  for (let i = FORMATION_TABLE_SIZE - 1; i >= 0; i--) {
    const z = Math.exp(i * step) - 1
    if (i < FORMATION_TABLE_SIZE - 1)
      formed += 0.5 * (integrand(z) + integrand(redshift[i + 1])) * step
    redshift[i] = z
    fraction[i] = formed
  }
  const today = fraction[0]
  for (let i = 0; i < FORMATION_TABLE_SIZE; i++)
    fraction[i] /= today
  return { redshift, fraction }
}

let formation: ReturnType<typeof formationTable> | null = null

/** Fraction of today's stellar mass that had formed by redshift z (1 today, falling towards 0 early on). */
export function stellarMassFraction(z: number): number {
  formation ??= formationTable()
  return interpolate(z, formation.redshift, formation.fraction)
}

/** Redshift for the on-screen label: whole numbers from 10 up, one decimal below, and "0" today. */
export function formatRedshift(z: number): string {
  if (z < 0.05)
    return '0'
  // From 9.95 one decimal would already read "10.0"
  return z >= 9.95 ? z.toFixed(0) : z.toFixed(1)
}
