import fs from 'node:fs'
import { join } from 'node:path'
import lodash from 'lodash'

const localePath = join('src', 'locales')

async function compareTranslationKeys(defaultLang = 'pt-BR') {
  const subdirs = (await fs.promises.readdir(localePath)).filter(async (dir) => {
    return (await fs.promises.stat(join(localePath, dir))).isDirectory()
  })

  if (!subdirs.includes(defaultLang)) {
    return {
      allMatch: false,
      errors: [`${defaultLang} não é válido como idioma padrão`],
    }
  }

  const defaultTranslate = JSON.parse(
    await fs.promises.readFile(join(localePath, defaultLang, 'translation.json'), {
      encoding: 'utf8',
    }),
  )
  const allKeys = Object.keys(defaultTranslate)
  const errors: string[] = []
  let allMatch = true

  for (const dir of subdirs) {
    const filePath = join(localePath, dir, 'translation.json')

    if (fs.existsSync(filePath)) {
      const jsonData = JSON.parse(await fs.promises.readFile(filePath, { encoding: 'utf8' }))
      const keys = Object.keys(jsonData)

      const diff = lodash.difference(allKeys, keys)

      if (diff.length > 0) {
        allMatch = false
        errors.push(
          `O arquivo '${dir}/translation.json' está faltando as chaves: ${diff.join(', ')}`,
        )
      }

      const diffReverse = lodash.difference(keys, allKeys)

      if (diffReverse.length > 0) {
        allMatch = false
        errors.push(
          `O arquivo '${dir}/translation.json' tem chaves extras: ${diffReverse.join(', ')}`,
        )
      }
    } else {
      errors.push(`Arquivo 'translation.json' não encontrado em '${dir}'`)
      allMatch = false
    }
  }

  return { allMatch, errors }
}

const { allMatch, errors } = await compareTranslationKeys()

if (!allMatch) {
  // biome-ignore lint/suspicious/noConsole: <explanation>
  console.error('Erros encontrados nas chaves JSON:', errors)
  process.exit(1)
} else {
  // biome-ignore lint/suspicious/noConsole: <explanation>
  console.log('Todas as chaves dos arquivos JSON estão consistentes.')
}
