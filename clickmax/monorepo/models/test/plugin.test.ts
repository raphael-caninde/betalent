import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import test, { describe } from 'node:test'
import fastifySensible from '@fastify/sensible'
import { fastify } from 'fastify'
import {
  DeleteQueryNode,
  InsertQueryNode,
  MergeQueryNode,
  NoResultError,
  SchemableIdentifierNode,
  SelectQueryNode,
  TableNode,
  UpdateQueryNode,
} from 'kysely'
import { kyselyErrorHandler } from '../src/plugin.js'

describe('kyselyNoResultHandler()', () => {
  const tableName = randomUUID()

  const queries = {
    updateSchemable: UpdateQueryNode.create([SchemableIdentifierNode.create(tableName)]),
    selectSchemable: SelectQueryNode.createFrom([SchemableIdentifierNode.create(tableName)]),
    deleteSchemable: DeleteQueryNode.create([SchemableIdentifierNode.create(tableName)]),

    updateTableNode: UpdateQueryNode.create([TableNode.create(tableName)]),
    selectTableNode: SelectQueryNode.createFrom([TableNode.create(tableName)]),
    insertTableNode: InsertQueryNode.create(TableNode.create(tableName)),
    deleteTableNode: DeleteQueryNode.create([TableNode.create(tableName)]),

    mergeTableNode: MergeQueryNode.create(TableNode.create(tableName)),
  }

  for (const [name, query] of Object.entries(queries)) {
    test(name, async (t) => {
      await t.test('registered', async () => {
        await using app = fastify()

        app.register(fastifySensible)
        app.setErrorHandler(kyselyErrorHandler)

        app.get('/', async () => {
          throw new NoResultError(query)
        })

        const reply = await app.inject().get('/')

        assert.strictEqual(reply.statusCode, 404)
        assert.deepStrictEqual(reply.json(), {
          statusCode: 404,
          error: 'Not Found',
          message: `Could not find ${tableName} with the given criteria`,
        })
      })

      await t.test('unregistered', async () => {
        await using app = fastify()

        app.register(fastifySensible)

        app.get('/', async () => {
          throw new NoResultError(query)
        })

        const reply = await app.inject().get('/')

        assert.strictEqual(reply.statusCode, 500)
        assert.deepStrictEqual(reply.json(), {
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'no result',
        })
      })
    })
  }
})
