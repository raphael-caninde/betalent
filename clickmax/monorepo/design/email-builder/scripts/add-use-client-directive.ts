import { readFileSync, writeFile } from 'node:fs'

/**
 * it adds 'use-client' directive at the top level of bundle main entry point
 */
export function addUseClientDirective(...path: string[]): void {
  for (const p of path) {
    const entryFile = readFileSync(p).toString().split('\n')
    entryFile.splice(0, 0, '"use client"')

    writeFile(p, entryFile.join('\n'), (err) => {
      if (err) throw err
    })
  }
}
