// @ts-check
/* eslint perfectionist/sort-objects: "error" */
import antfu from '@antfu/eslint-config'
import noRawDesignValues from './eslint/no-raw-design-values.js'

export default antfu(
  {
    formatters: true,
    markdown: {
      overrides: {
      },
    },
    pnpm: true,
  },
  {
    files: ['src/components/**/*.{vue,ts,js}'],
    plugins: { design: { rules: { 'no-raw-design-values': noRawDesignValues } } },
    rules: { 'design/no-raw-design-values': 'error' },
  },
).removeRules(
  'no-labels',
  'no-lone-blocks',
  'no-restricted-syntax',
  'node/prefer-global/buffer',
  'node/prefer-global/process',
  'prefer-rest-params',
  'symbol-description',
  'ts/ban-types',
  'ts/no-empty-object-type',
  'ts/no-invalid-this',
  'ts/no-unnecessary-type-constraint',
  'vue/no-template-shadow',
  'vue/no-v-text-v-html-on-component',
)
