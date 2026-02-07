import path from 'node:path'
import { CMConstants } from '@clickmax/constants'
import { defineConfig, type Options } from 'orval'
import { createClient } from './client.js'
import type { SdkFactoryOptions } from './types.js'

/**
 * O arquivo `openapi.yaml` tem que estar no mesmo diretório que o arquivo de configuração.
 *
 * Use `ln -s ../../servers/<service>/openapi.yaml openapi.yaml` para criar um link simbólico.
 */
function createServiceSdk(options: SdkFactoryOptions): Options {
  options.targetDir ??= 'generated'

  const globalNames = new Set<string>()

  return {
    input: {
      // Link simbólico deve ser criado para o openapi.yaml para que o turborepo
      // consiga fazer o cache do arquivo
      target: path.join(options.dirname, CMConstants.OpenAPI.filename),
      // Desabilitado pois isso valida até o nome das propriedades
      validation: false,
    },

    // Roda o build logo depois de gerar o código
    hooks: {
      afterAllFilesWrite: {
        command: 'pnpm post-build',
        injectGeneratedDirsAndFiles: false,
      },
    },

    output: {
      // React query + axios
      client: createClient(globalNames, options.title),
      mode: 'split',

      // https://github.com/orval-labs/orval/issues/1965#issuecomment-2719074991
      packageJson: 'fake',

      // Apenas em dev para ficar melhor no local mas não gastar tempo
      // de build no CI/CD
      prettier: false,
      biome: false,
      tslint: false,
      propertySortOrder: 'Alphabetical',

      // Output
      workspace: path.join(options.dirname, options.targetDir),
      target: './generated.ts',
      clean: true,
      indexFiles: true,
      urlEncodeParameters: true,

      override: {
        mutator: {
          path: path.resolve(__dirname, '../assets/fake-mutator.ts'),
          name: 'mutator',
        },

        // If we use the relative path to traverse the monorepo, the final dist
        // will contain two directories instead of the index.js file
        transformer(verb) {
          if (verb.mutator) verb.mutator.path = 'fake-mutator'
          return verb
        },

        query: {
          useSuspenseQuery: true,
          useSuspenseInfiniteQuery: true,
          shouldExportQueryKey: true,
          shouldSplitQueryKey: true,
          shouldExportMutatorHooks: true,
          shouldExportHttpClient: true,
        },
      },
    },
  }
}

export function createRootSdk(options: SdkFactoryOptions) {
  // Permite http://clickmax.localhost/openapi.yaml
  process.env.NODE_TLS_REJECT_UNAUTHORIZED ??= '0'

  return defineConfig({
    [options.title]: createServiceSdk(options),
  })
}
