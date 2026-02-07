import assert from 'node:assert'
import { describe, test } from 'node:test'
import { Type } from '@sinclair/typebox'
import { mockSchema } from '../src/mock.js'
import { TRef } from '../src/schemas.js'

const FooBar = Type.Object({ foo: Type.String() }, { $id: 'FooBar' })

describe('mockSchema()', () => {
  test('generates simple value', () => {
    const res = mockSchema(FooBar)

    assert.deepStrictEqual(res, { foo: res.foo })
  })

  test('generates extended value', () => {
    const res = mockSchema(FooBar, { baz: 'biz' })

    assert.deepStrictEqual(res, {
      foo: res.foo,
      baz: 'biz',
    })
  })

  test('generates overridden value', () => {
    const res = mockSchema(FooBar, { foo: 'biz' })

    assert.deepStrictEqual(res, {
      foo: 'biz',
    })
  })

  test('does not work with undef refs', () => {
    try {
      mockSchema(TRef(FooBar), { foo: 'biz' })
      assert.fail('Should have thrown')
    } catch (error: any) {
      assert.strictEqual(error.message, 'Reference not found: FooBar')
    }
  })

  test('works with registered refs', () => {
    mockSchema.addRef(FooBar)

    const res = mockSchema(TRef(FooBar), { foo: 'biz' })

    assert.deepStrictEqual(res, {
      foo: 'biz',
    })
  })
})
