/* eslint-disable consistent-return */
/* eslint-disable no-restricted-modules */
/* eslint-disable no-console */

/**
 * Do NOT allow using `npm` or `yarn` as package manager.
 */
import { unlinkSync, existsSync } from 'fs'

const deleteIfExists = (file) => {
	if (existsSync(file)) {
		return unlinkSync(file)
	}
}

if (!process.env.npm_execpath?.includes('pnpm')) {
	console.error(
		'\x1b[31m',
		`Dependencies must be installed via pnpm:
    $ pnpm install
  `
	)

	deleteIfExists('package-lock.json')
	deleteIfExists('yarn.lock')

	process.exit(1)
}
