import { extractOwnedIds } from './extract.js'
import { assertType, type ValidInput } from './utils.js'

/**
 * Erro lançado quando um valor do override necessário não está presente.
 *
 * `message` é o caminho do valor que não foi encontrado.
 */
export class FilterError extends Error {
  constructor(...paths: (string | number)[]) {
    super(paths.join('.'))
  }
}

/**
 * Filtra e aplica os valores de `override` em `original` de acordo com os valores
 *
 * @throws {FilterError} Se um valor necessário não está presente
 */
export function filterOwnedIds(
  original: any,
  override: any,
  detected: Record<string, ValidInput | Record<string, ValidInput>> = extractOwnedIds(original),
  root = true,
  ...paths: string[]
) {
  for (const key in detected) {
    if (root && key === 'id') {
      continue
    }

    const detectedValue = detected[key]

    if (!detectedValue) {
      continue
    }

    switch (detectedValue) {
      case 'remove':
        delete original[key]
        break

      case true:
        // Aqui o overrides nunca é um array de objetos, sempre um Id ou array de Ids
        if (!override?.[key]) {
          throw new FilterError(...paths, key)
        }

        original[key] = override[key]

        break

      default:
        filterOwnedIds(original[key], override[key], detectedValue, false, ...paths, key)
        assertType<typeof detectedValue, Record<string, ValidInput>>(true)
    }
  }
}
