import fs from 'node:fs'
import { join } from 'node:path'
import { MissingParameter } from '@module/ai/exceptions.js'
import type { FastifyRequest } from 'fastify'
const availableLanguages = new Set<string>()

async function initializeLanguages() {
  const localePath = 'src/locales'
  const subdirs = await fs.promises.readdir(localePath)

  for (const dir of subdirs) {
    const stat = await fs.promises.stat(join(localePath, dir))
    if (stat.isDirectory()) {
      availableLanguages.add(dir)
    }
  }
}

await initializeLanguages()

export async function translateEntities<T extends { key: string }>(
  list: T[] | undefined,
  req: FastifyRequest,
  namespace: string,
): Promise<[T & { name: string }, ...(T & { name: string })[]]> {
  const i18n = req.i18n
  const { lng } = req.headers
  const lang = Array.isArray(lng) ? lng[0] : lng || 'pt-BR'
  await i18n.changeLanguage(lang)

  if (!list || list.length === 0) throw new MissingParameter('list')

  const mapped = list.map((item) => {
    return {
      ...item,
      name: i18n.t(`${namespace}.${item.key}`),
    }
  })

  return mapped as [T & { name: string }, ...(T & { name: string })[]]
}
