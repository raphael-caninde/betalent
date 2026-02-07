import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'

let app

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  app.spy.restore().mock()
})

afterAll(async() => {
  await app.close()
})

test('should create a raw user', async() => {
  const data = app.factories.User.createMany({ useModel: false })

  expect(data).toBeTypeOf('object')
  expect(data).toHaveProperty('first_name')
})

test('should create an user with custom data', async() => {
  const data = app.factories.User.createMany({
    data: { first_name: 'John' },
    useModel: false,
  })

  expect(data).toBeTypeOf('object')
  expect(data).toHaveProperty('first_name')
  expect(data.first_name).toBe('John')
})

test('should create an user with model', async() => {
  const data = app.factories.User.create()

  expect(data).toBeTypeOf('object')
  expect(data).toHaveProperty('firstName')
})

test('should create many raw users', async() => {
  const data = app.factories.User.createMany({ length: 2, useModel: false })

  expect(data).toBeTypeOf('object')
  expect(data[0]).toHaveProperty('first_name')
  expect(data.length).toBe(2)
})

test('should create many raw users with custom data to all entries', async() => {
  const data = app.factories.User.createMany({ length: 2, useModel: false })

  expect(data).toBeTypeOf('object')
  expect(data[0]).toHaveProperty('first_name')
  expect(data.length).toBe(2)
})

test('should throw an error when custom data doesn\'t match length', async() => {
  const create = async() => await app.factories.User
    .createMany(
      {
        length: 2,
        useModel: false,
        data: [{ first_name: 'John' }],
      },
    )

  expect(create())
    .rejects
    .toThrow('the data does not have the corresponding length')
})

test('should create many raw users with custom data to all entries', async() => {
  const data = app.factories.User.createMany({
    length: 2,
    useModel: false,
    data: [{ id: '1' }, { id: '2' }],
  })

  expect(data).toBeTypeOf('object')
  expect(data[0]).toHaveProperty('id')
  expect(data.length).toBe(2)
  expect(data[0].id).toBe('1')
  expect(data[1].id).toBe('2')
})

test('should create many raw users with same custom data', async() => {
  const data = app.factories.User.createMany({
    length: 2,
    useModel: false,
    data: { id: '1' },
  })

  expect(data).toBeTypeOf('object')
  expect(data[0]).toHaveProperty('id')
  expect(data.length).toBe(2)
  expect(data[0].id).toBe('1')
  expect(data[1].id).toBe('1')
})
