/**
 * Real galaxies for the cosmic-web background: the GALFORM LC16 model
 * (Lacey et al. 2016) run on the Planck-Millennium simulation (Baugh et al.
 * 2019) at z = 0. Each galaxy carries its z = 0 position, its stellar mass and
 * an estimate of where its matter started (its Lagrangian position), so the
 * web can be grown along straight Zel'dovich paths, x(D) = q + D ψ, from
 * D = 0 to the true positions at D = 1.
 *
 * The files are written by scripts/cosmic-web/pack_catalogue.py, which
 * documents the format: a 16-byte header, then 11 bytes per galaxy.
 */
import type { CosmicWebField } from './cosmic-web'

export const CATALOGUE_MAGIC = 0x57434D50
const HEADER_BYTES = 16
const RECORD_BYTES = 11
const LOG_MASS_MIN = 8
const LOG_MASS_MAX = 12.5
const LOG2_DENSITY_MIN = -2
const LOG2_DENSITY_MAX = 6

// Dot radius scales as (M* / M_REF)^(1/3), the way a halo's radius scales
// with its mass, so a dot's area follows M*^(2/3); capped at both ends so
// dwarfs stay visible and the biggest galaxies do not swamp the view
const LOG_MASS_REFERENCE = 10
const MIN_SIZE = 0.35
const MAX_SIZE = 2.5
// Galaxies above ~10^10.5 Msun/h take the dense colour
const TONE_LOG_MASS_START = 10
const TONE_LOG_MASS_END = 11.2

export interface CatalogueHeader {
  count: number
  /** Box side in Mpc/h. */
  box: number
  /** Displacement unit in Mpc/h. */
  step: number
}

export function readHeader(buffer: ArrayBuffer): CatalogueHeader {
  if (buffer.byteLength < HEADER_BYTES)
    throw new Error('Galaxy catalogue is too short for its header')
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== CATALOGUE_MAGIC)
    throw new Error('Not a galaxy catalogue file')
  const header = {
    count: view.getUint32(4, true),
    box: view.getFloat32(8, true),
    step: view.getFloat32(12, true),
  }
  if (buffer.byteLength !== HEADER_BYTES + header.count * RECORD_BYTES)
    throw new Error('Galaxy catalogue length does not match its header')
  return header
}

/** Local galaxy density, in units of the mean, from its stored byte. */
export function densityOf(byte: number): number {
  return 2 ** (LOG2_DENSITY_MIN + (byte / 255) * (LOG2_DENSITY_MAX - LOG2_DENSITY_MIN))
}

export function logMassOf(byte: number): number {
  return LOG_MASS_MIN + (byte / 255) * (LOG_MASS_MAX - LOG_MASS_MIN)
}

/** Dot size multiplier for a galaxy of stellar mass 10^logMass Msun/h. */
export function sizeForLogMass(logMass: number): number {
  const size = 10 ** ((logMass - LOG_MASS_REFERENCE) / 3)
  return Math.min(Math.max(size, MIN_SIZE), MAX_SIZE)
}

function toneForLogMass(logMass: number): number {
  const t = Math.min(Math.max((logMass - TONE_LOG_MASS_START) / (TONE_LOG_MASS_END - TONE_LOG_MASS_START), 0), 1)
  return t * t * (3 - 2 * t)
}

/**
 * Join one or more catalogue files (which must share a box) into a field the
 * renderer can draw: positions are the Lagrangian positions q in Mpc/h,
 * displacements ψ = x(z=0) - q, and each galaxy's style is (size, tone).
 */
export function parseCatalogue(buffers: ArrayBuffer[]): CosmicWebField {
  const headers = buffers.map(readHeader)
  const count = headers.reduce((sum, h) => sum + h.count, 0)
  const box = headers[0]?.box ?? 1
  if (headers.some(h => h.box !== box))
    throw new Error('Galaxy catalogue files disagree on the box size')

  const positions = new Float32Array(count * 3)
  const displacements = new Float32Array(count * 3)
  // The renderer's density is 1 / (1 + D I1 + D² I2 + D³ I3). Setting
  // I1 = 1/rho - 1 (I2 = I3 = 0) makes it 1 at the start (D = 0) and the
  // galaxy's measured local density rho today (D = 1), so crowded regions
  // brighten as the web forms
  const invariants = new Float32Array(count * 3)
  const styles = new Float32Array(count * 2)
  const unit = box / 65536

  let i = 0
  buffers.forEach((buffer, b) => {
    const view = new DataView(buffer)
    const { count: n, step } = headers[b]
    for (let r = 0; r < n; r++, i++) {
      const o = HEADER_BYTES + r * RECORD_BYTES
      for (let c = 0; c < 3; c++) {
        const x = view.getUint16(o + 2 * c, true) * unit
        const d = view.getInt8(o + 6 + c) * step
        positions[3 * i + c] = (((x - d) % box) + box) % box
        displacements[3 * i + c] = d
      }
      invariants[3 * i] = 1 / densityOf(view.getUint8(o + 10)) - 1
      const logMass = logMassOf(view.getUint8(o + 9))
      styles[2 * i] = sizeForLogMass(logMass)
      styles[2 * i + 1] = toneForLogMass(logMass)
    }
  })

  return { size: box, count, positions, displacements, invariants, styles }
}
