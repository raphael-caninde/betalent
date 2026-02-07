import { defineWorkspace } from 'vitest/config'

const workspace = defineWorkspace([
  'api/vitest.config.js',
  'web/*/vitest.config.js',
])

export default workspace
