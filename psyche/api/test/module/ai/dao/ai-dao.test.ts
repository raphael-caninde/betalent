import { randomUUID } from 'node:crypto'
import { AIDao } from '@module/ai/dao/ai-dao.js'
import { ChatNotFound } from '@module/ai/exceptions.js'
import { db } from '@shared/database/kysely.js'
import { chatMock, messageMock, userMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, test } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

test('Should get all chats by user id', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values({ name: 'Org Test' })
    .returning('id')
    .executeTakeFirstOrThrow()

  const chatPayload = await db
    .insertInto('ai.chats')
    .values([
      chatMock({ userId: userPayload.id, organizationId: organizationPayload.id }),
      chatMock({ userId: userPayload.id, organizationId: organizationPayload.id }),
    ])
    .returningAll()
    .execute()

  cleanup.push(async () => {
    await db
      .deleteFrom('ai.chats')
      .where(
        'ai.chats.id',
        'in',
        chatPayload.map((chat) => chat.id),
      )
      .execute()
    await db.deleteFrom('identity.users').where('identity.users.id', '=', userPayload.id).execute()
  })

  const aiDao = new AIDao(db)
  const chats = await aiDao.getChatsByUserId(userPayload.id, { limit: 10, offset: 0 })

  expect(chats).toHaveLength(chatPayload.length)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('should get messages by chatId', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returning('id')
    .executeTakeFirstOrThrow()
  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values({ name: 'Org Test' })
    .returning('id')
    .executeTakeFirstOrThrow()

  const chatPayload = await db
    .insertInto('ai.chats')
    .values(chatMock({ userId: userPayload.id, organizationId: organizationPayload.id }))
    .returning('id')
    .executeTakeFirstOrThrow()

  const messagesPayload = await db
    .insertInto('ai.messages')
    .values([
      messageMock({ userId: userPayload.id, chatId: chatPayload.id, role: 'user' }),
      messageMock({ userId: userPayload.id, chatId: chatPayload.id, role: 'user' }),
    ])
    .returningAll()
    .execute()

  cleanup.push(async () => {
    await db
      .deleteFrom('ai.messages')
      .where(
        'ai.messages.id',
        'in',
        messagesPayload.map((message) => message.id),
      )
      .execute()
    await db.deleteFrom('ai.chats').where('ai.chats.id', '=', chatPayload.id).execute()
    await db.deleteFrom('identity.users').where('identity.users.id', '=', userPayload.id).execute()
  })

  const aiDao = new AIDao(db)
  const messages = await aiDao.getMessagesByChatId(chatPayload.id, userPayload.id)

  expect(messages).toHaveLength(2)
  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should get chats by id', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returning('id')
    .executeTakeFirstOrThrow()

  const organizationPayload = await db
    .insertInto('identity.organizations')
    .values({ name: 'Org Test' })
    .returning('id')
    .executeTakeFirstOrThrow()

  const chatPayload = await db
    .insertInto('ai.chats')
    .values(chatMock({ userId: userPayload.id, organizationId: organizationPayload.id }))
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('ai.chats').where('ai.chats.id', '=', chatPayload.id).execute()
    await db.deleteFrom('identity.users').where('identity.users.id', '=', userPayload.id).execute()
  })

  const aiDao = new AIDao(db)
  const chat = await aiDao.getChatById(chatPayload.id)

  expect(chat).toEqual(chatPayload)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should Throw ChatNotFound in getChatsByUserId', async () => {
  const aiDao = new AIDao(db)
  const getChats = async () => await aiDao.getChatById(randomUUID())

  await expect(getChats()).rejects.toThrowError(ChatNotFound)
})
