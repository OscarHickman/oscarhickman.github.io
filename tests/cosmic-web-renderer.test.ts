import { describe, expect, it } from 'vitest'
import { isSoftwareRenderer } from '../src/logics/cosmic-web-renderer'

describe('isSoftwareRenderer', () => {
  it('flags CPU rasterisers', () => {
    for (const name of [
      'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
      'Google SwiftShader',
      'llvmpipe (LLVM 15.0.7, 256 bits)',
      'Mesa softpipe',
      'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
    ])
      expect(isSoftwareRenderer(name), name).toBe(true)
  })

  it('keeps real GPUs and hidden names', () => {
    for (const name of [
      'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)',
      'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'Mali-G78',
      'Adreno (TM) 740',
      'Apple GPU',
      'WebKit WebGL',
    ])
      expect(isSoftwareRenderer(name), name).toBe(false)
    expect(isSoftwareRenderer(null)).toBe(false)
  })
})
