import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const RULE = 'design/no-raw-design-values'

async function rawValueErrors(code: string, filePath = 'src/components/Example.vue') {
  const eslint = new ESLint({ cwd: process.cwd() })
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter(m => m.ruleId === RULE).map(m => m.message)
}

describe('no-raw-design-values lint rule', () => {
  it('flags raw hex, px, ms and s values in a component', async () => {
    const errors = await rawValueErrors(`<template>
  <div class="box" />
</template>

<style scoped>
.box {
  color: #ff0000;
  padding: 12px;
  transition: opacity 300ms ease, transform 0.3s ease;
}
</style>
`)
    expect(errors).toHaveLength(4)
    expect(errors.join(' ')).toContain('#ff0000')
    expect(errors.join(' ')).toContain('12px')
    expect(errors.join(' ')).toContain('300ms')
    expect(errors.join(' ')).toContain('0.3s')
  }, 30_000)

  it('allows tokens, media-query breakpoints, comments and prose', async () => {
    const errors = await rawValueErrors(`<template>
  <p>Data from the 1990s</p>
</template>

<style scoped>
/* 4px grid, 120ms */
p {
  padding: var(--s-1);
  border: var(--hairline) solid var(--border);
  transition: color var(--dur-fast) var(--ease);
}

@media (min-width: 768px) {
  p { padding: var(--s-2); }
}
</style>
`)
    expect(errors).toEqual([])
  }, 30_000)

  it('does not apply outside src/components', async () => {
    const errors = await rawValueErrors('.a { padding: 12px; }\n', 'src/styles/example.css')
    expect(errors).toEqual([])
  }, 30_000)
})
