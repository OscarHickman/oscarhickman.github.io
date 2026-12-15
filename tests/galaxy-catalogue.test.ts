import { describe, expect, it } from 'vitest'
import { CATALOGUE_MAGIC, densityOf, logMassOf, parseCatalogue, readHeader, sizeForLogMass } from '../src/logics/galaxy-catalogue'

interface Galaxy {
  x: [number, number, number]
  d: [number, number, number]
  m: number
  /** Local density byte; 64 is the mean density. */
  r?: number
}

/** Build a catalogue file the way scripts/cosmic-web/pack_catalogue.py writes it. */
function catalogue(box: number, step: number, galaxies: Galaxy[]): ArrayBuffer {
  const buffer = new ArrayBuffer(16 + 11 * galaxies.length)
  const view = new DataView(buffer)
  view.setUint32(0, CATALOGUE_MAGIC, true)
  view.setUint32(4, galaxies.length, true)
  view.setFloat32(8, box, true)
  view.setFloat32(12, step, true)
  galaxies.forEach((g, i) => {
    const o = 16 + 11 * i
    g.x.forEach((c, k) => view.setUint16(o + 2 * k, c, true))
    g.d.forEach((c, k) => view.setInt8(o + 6 + k, c))
    view.setUint8(o + 9, g.m)
    view.setUint8(o + 10, g.r ?? 64)
  })
  return buffer
}

describe('readHeader', () => {
  it('reads count, box and step', () => {
    const header = readHeader(catalogue(100, 0.25, [{ x: [0, 0, 0], d: [0, 0, 0], m: 0 }]))
    expect(header.count).toBe(1)
    expect(header.box).toBe(100)
    expect(header.step).toBe(0.25)
  })

  it('rejects other files and truncated ones', () => {
    const wrong = catalogue(100, 0.25, [])
    new DataView(wrong).setUint32(0, 0, true)
    expect(() => readHeader(wrong)).toThrow()
    expect(() => readHeader(catalogue(100, 0.25, [{ x: [0, 0, 0], d: [0, 0, 0], m: 0 }]).slice(0, 20))).toThrow()
  })
})

describe('parseCatalogue', () => {
  it('puts each galaxy at its z = 0 position when the growth reaches 1', () => {
    const box = 128
    const galaxies: Galaxy[] = [
      { x: [32768, 16384, 0], d: [8, -4, 0], m: 0 },
      // Displaced across the box edge: the start must wrap back into the box
      { x: [100, 65000, 30000], d: [-100, 100, 50], m: 255 },
    ]
    const web = parseCatalogue([catalogue(box, 0.25, galaxies)])
    expect(web.count).toBe(2)
    expect(web.size).toBe(box)
    galaxies.forEach((g, i) => {
      for (let c = 0; c < 3; c++) {
        const q = web.positions[3 * i + c]
        expect(q).toBeGreaterThanOrEqual(0)
        expect(q).toBeLessThan(box)
        const today = (((q + web.displacements[3 * i + c]) % box) + box) % box
        expect(today).toBeCloseTo((g.x[c] * box) / 65536, 3)
      }
    })
  })

  it('joins several files and sizes dots by stellar mass', () => {
    const light = { x: [0, 0, 0], d: [0, 0, 0], m: 0 } as Galaxy
    const heavy = { x: [0, 0, 0], d: [0, 0, 0], m: 255 } as Galaxy
    const web = parseCatalogue([catalogue(10, 0.25, [light]), catalogue(10, 0.25, [heavy, heavy])])
    expect(web.count).toBe(3)
    expect(web.styles).toBeDefined()
    expect(web.styles![0]).toBeLessThan(web.styles![2])
    expect(web.styles![1]).toBe(0)
    expect(web.styles![3]).toBe(1)
  })

  it('refuses files from different boxes', () => {
    const g = { x: [0, 0, 0], d: [0, 0, 0], m: 0 } as Galaxy
    expect(() => parseCatalogue([catalogue(10, 0.25, [g]), catalogue(20, 0.25, [g])])).toThrow()
  })
})

describe('local density', () => {
  it('starts at 1 and reaches the stored density when the growth reaches 1', () => {
    const web = parseCatalogue([catalogue(10, 0.25, [{ x: [0, 0, 0], d: [0, 0, 0], m: 0, r: 255 }])])
    const volumeAt = (D: number) => 1 + D * web.invariants[0] + D * D * web.invariants[1] + D * D * D * web.invariants[2]
    expect(1 / volumeAt(0)).toBe(1)
    expect(1 / volumeAt(1)).toBeCloseTo(64)
  })

  it('maps the stored byte onto a quarter to 64 times the mean', () => {
    expect(densityOf(0)).toBe(0.25)
    expect(densityOf(255)).toBeCloseTo(64)
    expect(densityOf(64)).toBeCloseTo(1, 1)
  })
})

describe('mass scales', () => {
  it('maps the stored byte onto log stellar mass 8 to 12.5', () => {
    expect(logMassOf(0)).toBe(8)
    expect(logMassOf(255)).toBeCloseTo(12.5)
  })

  it('grows dot size as the cube root of mass, within caps', () => {
    expect(sizeForLogMass(10)).toBeCloseTo(1)
    expect(sizeForLogMass(11)).toBeCloseTo(10 ** (1 / 3))
    expect(sizeForLogMass(6)).toBe(0.35)
    expect(sizeForLogMass(14)).toBe(2.5)
  })
})
