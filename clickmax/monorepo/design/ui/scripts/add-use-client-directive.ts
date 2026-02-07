import { readFileSync, writeFile } from 'node:fs'

/**
 * it adds 'use-client' directive at the top level of bundle main entry point
 */
export function addUseClientDirective(...paths: string[]): void {
  for (const path of paths) {
    const entryFile = readFileSync(path).toString().split('\n')
    entryFile.splice(0, 0, '"use client"')

    writeFile(path, entryFile.join('\n'), (err) => {
      if (err) throw err
    })
  }
}
