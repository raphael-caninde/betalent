import { Sentry } from '@clickmax/sentry'
import {
  DeduplicateJoinsPlugin,
  HandleEmptyInListsPlugin,
  Kysely,
  ParseJSONResultsPlugin,
  PostgresDialect,
  replaceWithNoncontingentExpression,
} from 'kysely'
import pg from 'pg'
import Cursor from 'pg-cursor'
import type { BaseLogger } from 'pino'
import { CustomCamelCasePlugin } from './camel-case.js'
import type { ClickmaxKyselyDbOptions } from './schema.js'

/**
 * Configuração do banco de dados.
 */
export type KyselyDbOptions = ClickmaxKyselyDbOptions & {
  /**
   * Um logger para registrar as consultas executadas, caso necessário.
   */
  log?: BaseLogger

  /**
   * Configurações extra de pool de conexões.
   */
  pool?: Omit<pg.PoolConfig, 'options' | 'log' | 'database' | 'user' | 'password' | 'host' | 'port'>
}

/**
 * Uma instância do Kysely que se conecta a um banco de dados PostgreSQL.
 *
 * Pode ser usada com `await using` para garantir que a conexão seja fechada.
 *
 * @example
 * ```ts
 * await using kysely = new KyselyDb()
 *
 * kysely.selectFrom('Product').execute()
 * ```
 */
export class KyselyDb<DB> extends Kysely<DB> {
  constructor({ pool, log, ...connections }: KyselyDbOptions, searchPath?: string | null) {
    const customCamelCasePlugin = new CustomCamelCasePlugin()

    // Sets a default schema search path if not provided
    const options: pg.PoolConfig['options'] | undefined = searchPath
      ? `-c search_path=${searchPath}`
      : undefined

    super({
      dialect: new PostgresDialect({
        cursor: Cursor,
        pool: new pg.Pool({
          database: connections.CLICKMAX_DB_DATABASE,
          user: connections.CLICKMAX_DB_USER,
          password: connections.CLICKMAX_DB_PASSWORD,
          host: connections.CLICKMAX_DB_HOST,
          port: connections.CLICKMAX_DB_PORT,
          ...pool,
          options,
        }),
      }),
      plugins: [
        customCamelCasePlugin,
        new HandleEmptyInListsPlugin({ strategy: replaceWithNoncontingentExpression }),
        new ParseJSONResultsPlugin(),
        new DeduplicateJoinsPlugin(),
      ],
      // Evita duplicar spans SQL em ambientes com OpenTelemetry (logger + db)
      log:
        !Sentry.isEnabled() && log
          ? (event) =>
              log.trace({
                name: 'query',
                query: event.query.sql,
                queryDurationMillis: event.queryDurationMillis,
              })
          : undefined,
    })

    this.fixInnerSnakeCase = customCamelCasePlugin.fixInnerSnakeCase
  }

  /**
   * Helpers como `jsonArrayFrom` não funcionam com o CamelCasePlugin, logo este método existe para resolver este
   * problema.
   *
   * @example
   *
   * ```ts
   * const query = this.hermesDb
   *   .selectFrom('Messages')
   *   .where('id', '=', messageId)
   *   .where('ownerId', '=', ownerId)
   *   .select((eb) =>
   *     jsonArrayFrom(
   *       eb
   *         .selectFrom('MessageContents')
   *         .selectAll()
   *         .whereRef('Messages.id', '=', 'MessageContents.messageId')
   *         .orderBy('MessageContents.order')
   *     ).as('contents')
   *   )
   *   .selectAll()
   *   .executeTakeFirstOrThrow();
   *
   * // query[0].contents tem MessageContents mas em snake_case
   * fixInnerSnakeCase(query, 'contents');
   * ```
   */
  fixInnerSnakeCase: CustomCamelCasePlugin['fixInnerSnakeCase']
}
