// Github Actions clones the private key using 0644 permissions
// This changes the permissions to 0600 to avoid Unprotected Private Key File errors

import { chmodSync, statSync } from 'node:fs'
import path from 'node:path'

const privateKey = path.resolve(import.meta.dirname, '../keys/id_sish')

// Don't do anything in windows
let executed = process.platform === 'win32'

export function sishPrivateKey(logError: (args: unknown, message: string) => void) {
  if (!executed) {
    try {
      const { mode } = statSync(privateKey)

      if ((mode & 0o777) !== 0o600) {
        chmodSync(privateKey, 0o600)
      }

      executed = true
    } catch (err) {
      logError(err, 'Unable to set private key permissions')
    }
  }

  return privateKey
}
