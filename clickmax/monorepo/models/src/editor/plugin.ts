/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { EditorDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    editorDb: EditorKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class EditorKyselyDb extends KyselyDb<EditorDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'editor')
  }
}

/**
 * A plugin with the `editorDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const editorKyselyPlugin = kyselyPluginFactory({ prefix: 'editorDb' }, EditorKyselyDb)
