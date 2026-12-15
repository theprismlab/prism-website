import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,jsx,vue}'],
  },

  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
  },

  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],

  {
    rules: {
      'vue/multi-word-component-names': 'off',
      // Vuetify's data table names its cell slots `item.<column>` (e.g. #item.screenStatus),
      // which this rule otherwise reads as a slot modifier.
      'vue/valid-v-slot': ['error', { allowModifiers: true }],
    },
  }
]
