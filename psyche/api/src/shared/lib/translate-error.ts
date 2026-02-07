import fs from 'node:fs'
import { join } from 'node:path'
import type { FastifyError, FastifyRequest } from 'fastify'

const availableLanguages = new Set<string>()

async function initializeLanguages() {
  const localePath = join('src', 'locales')
  const subdirs = await fs.promises.readdir(localePath)

  for (const dir of subdirs) {
    const stat = await fs.promises.stat(join(localePath, dir))
    if (stat.isDirectory()) {
      availableLanguages.add(dir)
    }
  }
}
await initializeLanguages()

export const translateError = async (
  { message, name, ...error }: FastifyError,
  req: FastifyRequest,
) => {
  const { lng } = req.headers
  let language = Array.isArray(lng) ? lng[0] : lng || 'pt-BR'
  const i18n = req.i18n

  if (!availableLanguages.has(language!)) {
    language = 'pt-BR'
    return {
      message: 'Idioma inválido.',
      code: 'invalid-language',
    }
  }

  await i18n.changeLanguage(language)

  const existError = typeof message === 'string' ? i18n.exists(message) : false
  const translatedMessage = existError ? i18n.t(message) : i18n.t('generic-error')
  const code = existError ? message : 'generic-error'

  return {
    ...error,
    translatedMessage,
    error: name,
    code,
  }
}
