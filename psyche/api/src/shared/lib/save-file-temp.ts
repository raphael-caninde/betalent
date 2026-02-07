import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { createWriteStream } from 'node:fs'
import path from 'node:path'
import { pipeline as _pipeline } from 'node:stream'
import { promisify } from 'node:util'

const pipeline = promisify(_pipeline)

/**
 * Saves a file temporarily in a designated temporary directory.
 *
 * @param file - A readable stream representing the file to be saved.
 * @param filename - The original name of the file.
 * @returns A promise that resolves to the full path of the saved temporary file.
 * @throws An error if the file cannot be saved temporarily.
 */
export async function saveFileTemp(file: NodeJS.ReadableStream, filename: string): Promise<string> {
  const tempDir = path.join(process.cwd(), 'temp')

  try {
    await fs.mkdir(tempDir, { recursive: true })

    const fileName = `${randomUUID()}-${filename}`
    const filePath = path.join(tempDir, fileName)

    await pipeline(file, createWriteStream(filePath))

    return filePath
  } catch (error) {
    throw new Error(`Failed to save file temporarily: ${String(error)}`)
  }
}

/**
 * Removes a previously saved temporary file.
 *
 * @param filePath Full path of the temporary file.
 */
export async function removeTempFile(filePath: string): Promise<void> {
  const tempDir = path.join(process.cwd(), 'temp')

  if (filePath.startsWith(tempDir)) {
    await fs.rm(filePath, { force: true })
  }
}
