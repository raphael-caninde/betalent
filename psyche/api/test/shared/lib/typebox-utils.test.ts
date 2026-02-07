import { parse, serialize } from '@shared/lib/typebox-utils.js'
import { Type } from '@sinclair/typebox'
import { expect, test } from 'vitest'

test('Parse a valid json', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const json = { name: 'John', age: 30 }

  const [error, parsed] = parse(schema, Buffer.from(JSON.stringify(json)))

  expect(error).toBeNull()
  expect(parsed).toEqual(json)
})

test('Return required error when parse an invalid json', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const json = { name: 'John', other: 30 }

  const [error, parsed] = parse(schema, Buffer.from(JSON.stringify(json)))

  expect(error).toStrictEqual([
    {
      instancePath: '',
      keyword: 'required',
      message: "must have required property 'age'",
      params: {
        missingProperty: 'age',
      },
      schemaPath: '#/required',
    },
  ])
  expect(parsed).toBeNull()
})

test('Return empty message error when parse an empty string', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const [error, parsed] = parse(schema, Buffer.from(''))

  expect((error as Error).message).toBe('empty message')
  expect(parsed).toBeNull()
})

test('Return invalid json error when parse a broken json', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const [error, parsed] = parse(schema, Buffer.from('{"a":1'))

  expect((error as Error).message).toBe('invalid json')
  expect(parsed).toBeNull()
})

test('Serialize a valid json', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const json = { name: 'John', age: 30 }

  const [error, serialized] = serialize(schema, json)

  expect(error).toBeNull()
  expect(serialized).toEqual(JSON.stringify(json))
})

test('Return invalid json error when serialize an invalid json', async () => {
  const schema = Type.Object({
    name: Type.String(),
    age: Type.Number(),
  })

  const json = { name: 'John', other: 30 }

  const [error, serialized] = serialize(schema, json as unknown as typeof schema.static)

  expect(error).toEqual([
    {
      instancePath: '',
      keyword: 'required',
      message: "must have required property 'age'",
      params: {
        missingProperty: 'age',
      },
      schemaPath: '#/required',
    },
  ])
  expect(serialized).toBeNull()
})
