import { test, expect, beforeAll, afterAll, vi, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import falso from '@ngneat/falso'
import { randomUUID } from 'node:crypto'
import Spy from './helpers/spy.js'

let app

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should get current user', async() => {
  const user = app.factories.User.create({
    useModel: false,
    data: {
      email: app.defaultTemplateEmail,
      password: app.defaultPasswordHash,
    },
  })
  const userInfo = app.factories.UserInfo.create({
    useModel: false,
    data: { owner_id: user.id },
  })
  await app.models.User.query().insert(user).run()

  const address = app.factories.Address.create({
    useModel: false,
    data: { user_id: user.id },
  })

  await app.models.Address.query().insert(address).run()

  await app.models.UserInfo.query().insert({
    id: randomUUID(),
    owner_id: user.id,
    cpf: userInfo.cpf,
    birth_date: userInfo.birth_date,
  }).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/users/me',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(json.user.firstName).toBe(user.first_name)
})

test('should disconnect expired user', async() => {
  const currentDate = new Date()
  const eightDaysAgo = new Date(currentDate)
  eightDaysAgo.setDate(currentDate.getDate() - 8)

  const user = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })

  const userInfo = app.factories.UserInfo.create({
    useModel: false,
    data: { owner_id: user.id },
  })

  await app.models.User.query().insert(user).run()

  await app.models.UserInfo.query().insert({
    id: randomUUID(),
    owner_id: user.id,
    cpf: userInfo.cpf,
  }).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { pages: 80, domains: 5, funnels: 10, webhooks: 5 },
      expireAt: eightDaysAgo,
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/users/me',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('INVALID_CREDENTIALS')
})

test('should update an user', async() => {
  const user = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      email: app.defaultUserEmail,
    },
  })

  const userInfo = app.factories.UserInfo.create({
    useModel: false,
  })

  const address = app.factories.Address.create({
    useModel: false,
    user_id: user.id,
  })

  app.spy.session.user = user
  await app.models.User.query().insert(user).run()
  const email = falso.randEmail()
  const response = await app.inject({
    method: 'PUT',
    url: `/api/users/${user.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: user.first_name,
      cpf: userInfo.cpf,
      email,
      phone: user.phone,
      country: address.country,
      city: address.city,
      state: address.state,
      zipCode: address.zip_code,
      street: address.street,
      number: address.number,
      neighborhood: address.neighborhood,
      complement: address.complement,
      birthDate: userInfo.birth_date,
    },
  })

  const json = response.json()

  expect(response.statusCode).toBe(200)
  expect(json.user.firstName).toBe(user.first_name)
  expect(json.user.email).toBe(email)
  expect(json.user.cpfUser).toBe(userInfo.cpf)
  expect(app.spy.query.update).toBeCalledWith({
    email,
    first_name: user.first_name,
    last_name: '',
    phone: user.phone,
  })
  expect(app.spy.query.insert).toHaveBeenCalledWith({
    owner_id: user.id,
    cpf: userInfo.cpf,
    id: expect.anything(),
    birth_date: userInfo.birth_date,
  })
})

test('should update an user first access', async() => {
  const user = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      email: app.defaultUserEmail,
    },
  })

  app.spy.session.user = user
  await app.models.User.query().insert(user).run()
  const email = falso.randEmail()
  const response = await app.inject({
    method: 'PUT',
    url: `/api/users/${user.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: user.first_name,
      email,
      phone: user.phone,
    },
  })

  const json = response.json()

  expect(response.statusCode).toBe(200)
  expect(json.user.firstName).toBe(user.first_name)
  expect(json.user.email).toBe(email)
  expect(app.spy.query.update).toBeCalledWith({
    email,
    first_name: user.first_name,
    last_name: '',
    phone: user.phone,
  })
})

test('should update an user password', async() => {
  const [user] = await app.models.User.query()
    .where('email', app.defaultTemplateEmail)
    .fetch()
    .run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: '/api/change-password',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      oldPassword: '123456aB!',
      password: '123456aB!',
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})

test('should send redefinition mail', async() => {
  const user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })

  await app.models.User.query().insert(user).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/send-redefinition',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: user.email,
    },
  })
  const json = response.json()

  expect(app.spy.queues.add.email).toBeCalledWith(
    'resetPassword', {
      email: user.email,
      code: expect.anything(),
    },
    {
      attempts: 3,
      backoff: 10000,
    })

  expect(json.message).toBe('Email sent to the queue!')
})

test('should verify password redefinition code', async() => {
  const code = falso.randNumber({ min: 100000, max: 999999 })
  const password = app.defaultPasswordHash

  const currentTime = new Date()
  const thirtyMinutes = 30 * 60 * 1000
  const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

  const codeJson = {
    code,
    tries: 0,
    expirationTime,
  }

  const user = app.factories.User.create({
    useModel: false,
    data: {
      password,
      code: JSON.stringify(codeJson),
    },
  })
  await app.models.User.query().insert(user).run()

  const response = await app.inject({
    method: 'POST',
    url: '/api/verify-code',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: user.email,
      code,
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})

test('should verify user first access token', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })

  const [user] = await app.models.User
    .query()
    .returning(
      'id',
      'first_name',
      'last_name',
      'email',
      'phone',
      'token',
      'created_at',
      'updated_at',
    )
    .insert(userPayload)
    .run()

  app.spy.redis.get.mockReturnValue(null)

  const response = await app.inject({
    method: 'POST',
    url: '/api/verify-token',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: user.email,
      token: user.token,
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})

test('should reset user password', async() => {
  const code = falso.randNumber({ min: 100000, max: 999999 })
  const password = app.defaultPasswordHash

  const currentTime = new Date()
  const thirtyMinutes = 30 * 60 * 1000
  const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

  const codeJson = {
    code,
    tries: 0,
    expirationTime,
  }

  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password,
      code: JSON.stringify(codeJson),
      active: true,
    },
  })

  await app.models.User
    .query()
    .insert(userPayload)
    .run()

  const newPassword = falso.randWord()

  app.spy.redis.get.mockReturnValue(null)

  app.spy.session.user = userPayload
  const response = await app.inject({
    method: 'POST',
    url: '/api/reset-password',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: userPayload.email,
      code,
      password: newPassword,
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})

test('should get signed URL for user image upload', async() => {
  const [user] = await app.models.User.query()
    .where('email', app.defaultTemplateEmail)
    .fetch()
    .run()

  const s3MockUrl = 'https://mock.com'
  const filename = user.id
  const spy = vi.spyOn(app.s3.avatars, 'generateSignedUrl').mockReturnValue(s3MockUrl)

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/users/${user.id}/image`,
    headers: {
    },
    body: {
      mimetype: 'image/jpeg',
    },
  })
  const json = response.json()

  vi.spyOn(app.s3.avatars, 'generateSignedUrl').mockRestore()

  expect(spy).toBeCalledWith({
    filename,
    mimetype: 'image/jpeg',
  })
  expect(response.statusCode).toBe(200)
  expect(json.signedUrl).toBe(s3MockUrl)
  expect(json.filename).toBe(filename)
})
