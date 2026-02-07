import { Writable, pipeline } from 'node:stream'
import type { MultipartFile } from '@fastify/multipart'
import csv from 'csv-parser'

export async function csvReader<T>(data: MultipartFile): Promise<T[]> {
  const results: T[] = []

  await new Promise((resolve, reject) => {
    const transformStream = csv({ separator: ',' })

    const writeStream = new Writable({
      objectMode: true,
      write(chunk, _encoding, callback) {
        results.push(chunk)
        callback()
      },
    })

    pipeline(data.file, transformStream, writeStream, (err) => {
      if (err) {
        reject(err)
      } else {
        resolve(results)
      }
    })
  })

  return results
}
