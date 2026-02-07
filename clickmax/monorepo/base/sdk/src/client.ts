// Já peço desculpas por essa confusão. Pelo fato dos SDKs serem usados em vários
// projetos, não existe como usarmos o `mutator` ou instancia padrão do axios.
// Fazendo assim, cada usuário do pacote disponibilizar a sua própria instância
// do axios, coisa que o Orval não tem suporte por padrão.

// Esse cliente customizado faz o wrap das funções em uma função root e troca
// o import axios padrão para virar o parâmetro da função factory criada.

// Fontes para referencia:
// Cliente `axios`: https://github.com/orval-labs/orval/blob/329218a8411174376492bfdaaaad4810b9d0bd3b/packages/axios/src/index.ts#L255
// Cliente `query`: https://github.com/orval-labs/orval/blob/329218a8411174376492bfdaaaad4810b9d0bd3b/packages/query/src/index.ts#L1499

import type { OutputClientFunc } from 'orval'
import { MutatorCode } from './mutator'

export function createClient(names: Set<string>, title: string): OutputClientFunc {
  return (clients) => ({
    ...clients['react-query'],
    async client(...args) {
      const client = await clients['react-query'].client!(...args)

      while (true) {
        const match = client.implementation.match(/export (?:const|function) (\w+)/i)

        if (!match) {
          break
        }

        // removes export
        client.implementation =
          client.implementation.slice(0, match.index) +
          client.implementation.slice(match.index! + 7)

        // adds to names
        names.add(match[1]!)
      }

      while (true) {
        const match = client.implementation.match(/export type (?:.+)/i)

        if (!match) {
          break
        }

        // removes line
        client.implementation = client.implementation.replace(match[0], '')
      }

      return client
    },

    dependencies(...params) {
      const dependencies = clients['react-query'].dependencies!(...params)

      let axiosDependency = dependencies.find((dependency) => dependency.dependency === 'axios')

      if (!axiosDependency) {
        axiosDependency = { dependency: 'axios', exports: [] }
        dependencies.push(axiosDependency)
      }

      const axiosDefaultImport = axiosDependency.exports.findIndex(
        (exported) => exported.name === 'axios',
      )

      // Removes if present
      if (axiosDefaultImport !== -1) {
        axiosDependency.exports.splice(axiosDefaultImport, 1)
      }

      axiosDependency.exports.push({ name: 'AxiosInstance' })
      axiosDependency.exports.push({ name: 'AxiosRequestConfig' })

      return dependencies
    },
    header(opts) {
      const header = clients['react-query'].header?.(opts) || ''
      return `${header} export const create${title}Api = (axios: AxiosInstance) => {\n${MutatorCode}\n`.trimStart()
    },
    footer() {
      const footer =
        `return {\n  mutator, ${Array.from(names.values()).join(',\n  ')}}\n}`.trimEnd()

      // Since footer is only rendered once at the end,
      // this clears the set for possible future runs
      names.clear()

      return footer
    },
  })
}
