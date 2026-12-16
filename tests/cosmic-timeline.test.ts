import { describe, expect, it } from 'vitest'
import { formatRedshift, growthAtRedshift, loopProgress, redshiftAtGrowth, stellarMassFraction } from '../src/logics/cosmic-timeline'

describe('growthAtRedshift', () => {
  // Reference values from growth() in scripts/cosmic-web/extract_pmill_lc16.py (Omega_m = 0.307)
  const reference: [number, number][] = [[0, 1], [0.5, 0.77117], [1, 0.60941], [2, 0.4194], [3, 0.31721], [5, 0.21241], [9, 0.12764], [20, 0.0608]]

  it('matches the catalogue script\'s growth factor', () => {
    for (const [z, d] of reference)
      expect(growthAtRedshift(z)).toBeCloseTo(d, 3)
  })

  it('round-trips through redshiftAtGrowth', () => {
    for (const z of [0, 0.3, 1, 4.5, 9, 20])
      expect(redshiftAtGrowth(growthAtRedshift(z))).toBeCloseTo(z, 2)
  })

  it('gives redshift 0 from today onwards', () => {
    expect(redshiftAtGrowth(1)).toBe(0)
    expect(redshiftAtGrowth(1.2)).toBe(0)
  })
})

describe('stellarMassFraction', () => {
  // Reference: Madau & Dickinson (2014) eq. 15 integrated in numpy with Omega_m = 0.307
  const reference: [number, number][] = [[0, 1], [0.5, 0.8311], [1, 0.6192], [2, 0.2514], [3, 0.0885], [6, 0.0081]]

  it('follows the integrated cosmic star-formation history', () => {
    for (const [z, f] of reference)
      expect(stellarMassFraction(z)).toBeCloseTo(f, 3)
  })

  it('has half of today\'s stars formed by z = 1.3', () => {
    expect(stellarMassFraction(1.3)).toBeCloseTo(0.49, 2)
  })

  it('only falls going back in time', () => {
    for (let z = 0; z < 20; z += 0.1)
      expect(stellarMassFraction(z + 0.1)).toBeLessThan(stellarMassFraction(z))
  })
})

describe('loopProgress', () => {
  const loop = { forwardSeconds: 20, holdSeconds: 5, backwardSeconds: 20 }

  it('runs forward, holds today, runs back, and repeats', () => {
    expect(loopProgress(0, loop)).toBe(0)
    expect(loopProgress(10, loop)).toBeCloseTo(0.75, 10)
    expect(loopProgress(20, loop)).toBe(1)
    expect(loopProgress(22.5, loop)).toBe(1)
    expect(loopProgress(35, loop)).toBeCloseTo(0.75, 10)
    expect(loopProgress(45, loop)).toBe(0)
    expect(loopProgress(55, loop)).toBeCloseTo(loopProgress(10, loop), 10)
  })

  it('rests only at today: eases into and out of the hold, turns at the start at full speed', () => {
    const speed = (t: number) => (loopProgress(t + 1e-4, loop) - loopProgress(t - 1e-4, loop)) / 2e-4
    expect(speed(19.999)).toBeCloseTo(0, 2)
    expect(speed(25.001)).toBeCloseTo(0, 2)
    expect(speed(0.01)).toBeCloseTo(0.1, 2)
    expect(speed(44.99)).toBeCloseTo(-0.1, 2)
  })

  it('never jumps', () => {
    let previous = loopProgress(0, loop)
    for (let t = 0.01; t < 100; t += 0.01) {
      const value = loopProgress(t, loop)
      expect(Math.abs(value - previous)).toBeLessThan(0.002)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
      previous = value
    }
  })
})

describe('formatRedshift', () => {
  it('shows whole numbers from 10 up, one decimal below, and 0 today', () => {
    expect(formatRedshift(19.6)).toBe('20')
    expect(formatRedshift(9.97)).toBe('10')
    expect(formatRedshift(9.94)).toBe('9.9')
    expect(formatRedshift(0.26)).toBe('0.3')
    expect(formatRedshift(0.04)).toBe('0')
    expect(formatRedshift(0)).toBe('0')
  })
})
