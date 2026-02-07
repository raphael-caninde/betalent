/* eslint-disable no-restricted-modules */
/* eslint-disable no-console */

/**
 * Do NOT allow using `npm` or `yarn` as package manager.
 */
const { unlinkSync, existsSync } = require('fs')

const deleteIfExists = (file) => {
  if (existsSync(file)) {
    return unlinkSync(file)
  }

  return
}

if (!process.env.npm_execpath?.includes('yarn')) {
  console.error(
    '\x1b[31m',
    `Dependencies must be installed via yarn:
    $ yarn install
  `
  )

  deleteIfExists('package-lock.json')
  deleteIfExists('pnpm-lock.yaml')

  process.exit(1)
}
