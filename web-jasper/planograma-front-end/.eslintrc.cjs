/* eslint-env node */
require('@rushstack/eslint-patch/modern-module-resolution')

module.exports = {
  root: true,
  extends: [
    'plugin:vue/vue3-essential',
    'eslint:recommended',
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier'
  ],
  plugins: ['simple-import-sort'],
  overrides: [
    {
      files: ['e2e/**/*.{test,spec}.{js,ts,jsx,tsx}']
    },
    {
      files: ['src/app/**/pages/**/*.vue', 'src/app/global/**/*.vue'],
      rules: {
        'vue/multi-word-component-names': 'off'
      }
    }
  ],
  rules: {
    'simple-import-sort/imports': 'error'
  },
  settings: {
    'import/resolver': {
      typescript: true,
      node: true
    }
  },
  parserOptions: {
    ecmaVersion: 'latest'
  }
}
