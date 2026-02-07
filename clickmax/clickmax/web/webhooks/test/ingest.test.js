import { createHmac, randomUUID } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { getServer } from '../index.js'

let app
let port
let base
let spyQuery
let spyQueryInsert
let spyWebhookQueue

beforeAll(async() => {
  app = await getServer()
  await app.listen()
  port = app.server.address().port
  base = path => `http://localhost:${port}${path}`
})

beforeEach(async() => {
  spyQuery?.mockRestore()
  spyQueryInsert?.mockRestore()
  spyWebhookQueue?.mockRestore()

  spyQuery = vi.spyOn(app.Query.prototype, 'run')
  spyQueryInsert = vi.spyOn(app.Query.prototype, 'insert')
  spyWebhookQueue = vi.spyOn(app.queues.webhook, 'add')
})

afterAll(async() => {
  await app.close()
  spyQuery.mockRestore()
  spyQueryInsert.mockRestore()
  spyWebhookQueue.mockRestore()
})

test('should return 401', async() => {
  spyQuery.mockReturnValue([])

  const response = await fetch(base('/token'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })

  expect(response.status).toBe(401)
})

test('should return 401 without platform', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'abc',
      token: 'abc',
    },
  ])

  const response = await fetch(base('/token'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })

  expect(response.status).toBe(401)
})

test('should hotmart return 401', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'hotmart',
      token: 'abc',
    },
  ])

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-hotmart-hottok': '1234',
    },
    body: JSON.stringify({}),
  })

  expect(response.status).toBe(401)
})

test('should ticto return 401', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'ticto',
      token: 'abc',
    },
  ])

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      authorization: 'Bearer 1234',
    },
    body: JSON.stringify({}),
  })

  expect(response.status).toBe(401)
})

test('should kiwify return 401', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'kiwify',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
  }

  const order = JSON.stringify(body)

  const signature = createHmac('sha1', '1234').update(order).digest('hex')

  const response = await fetch(base(`/1?signature=${signature}`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: order,
  })

  expect(response.status).toBe(401)
})

// test('should eduzz return 401', async () => {
//   spyQuery
//     .mockReturnValue([])
//     .mockReturnValueOnce([{
//       id: 'id',
//       owner_id: 'id',
//       platform: 'eduzz',
//       token: '123',
//     }])

//   const body = {
//     a: 1,
//     b: 2,
//     origin_secret: '1234'
//   }

//   const response = await fetch(
//     base('/1'),
//     {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(body)
//     }
//   )

//   expect(response.status).toBe(401)
// })

test('should monetizze return 401', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'monetizze',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
    chave_unica: '1234',
  }

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(401)
})

test('should hotmart return 201', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'hotmart',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
  }

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-hotmart-hottok': '123',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(201)
  expect(spyWebhookQueue).toBeCalledWith('hotmartIngest', {
    incomingId: 'id',
    ownerId: 'id',
    body,
    headers: expect.objectContaining({
      'content-type': 'application/json',
    }),
  })
})

test('should ticto return 201', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'ticto',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
    token: '123',
  }

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(201)
  expect(spyWebhookQueue).toBeCalledWith('tictoIngest', {
    incomingId: 'id',
    ownerId: 'id',
    body,
    headers: expect.objectContaining({
      'content-type': 'application/json',
    }),
  })
})

test('should kiwify return 201', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'kiwify',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
  }

  const order = JSON.stringify(body)

  const signature = createHmac('sha1', '123').update(order).digest('hex')

  const response = await fetch(base(`/1?signature=${signature}`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: order,
  })

  expect(response.status).toBe(201)
  expect(spyWebhookQueue).toBeCalledWith('kiwifyIngest', {
    incomingId: 'id',
    ownerId: 'id',
    body,
    headers: expect.objectContaining({
      'content-type': 'application/json',
    }),
  })
})

test('should eduzz return 201', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'eduzz',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
    origin_secret: '123',
  }

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(201)
  expect(spyWebhookQueue).toBeCalledWith('eduzzIngest', {
    incomingId: 'id',
    ownerId: 'id',
    body,
    headers: expect.objectContaining({
      'content-type': 'application/json',
    }),
  })
})

test('should monetizze return 201', async() => {
  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: 'id',
      platform: 'monetizze',
      token: '123',
    },
  ])

  const body = {
    a: 1,
    b: 2,
    chave_unica: '123',
  }

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(201)
  expect(spyWebhookQueue).toBeCalledWith('monetizzeIngest', {
    incomingId: 'id',
    ownerId: 'id',
    body,
    headers: expect.objectContaining({
      'content-type': 'application/json',
    }),
  })
})

test('should vunel return 201', async() => {
  const uuid = randomUUID()

  spyQuery.mockReturnValue([]).mockReturnValueOnce([
    {
      id: 'id',
      owner_id: uuid,
      platform: 'vunel',
      token: '123',
    },
  ])

  const body = [
    {
      email: 'teste@email.com',
      name: 'john doe',
    },
    {
      email: 'teste2@email.com',
      name: 'Luca flo',
    },
  ]

  const response = await fetch(base('/1'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  expect(response.status).toBe(201)
})
