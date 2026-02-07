import { randomUUID } from 'node:crypto'
import { insertFlow } from '@clickmax/flows-engine'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  crmDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  productsDb,
} from '../../util/test/databases.js'

describe('Flow cloning', () => {
  it('Imports a simple flow', async () => {
    const services = await createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const list = await crmDb
      .insertInto('Lists')
      .values({
        ownerId: owner.id,
        name: 'List A',
        description: 'List A description',
        filter: {},
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const telegramBot = await hermesDb
      .insertInto('TelegramBot')
      .values({
        ownerId: owner.id,
        username: 'bot A',
        telegramTid: '123456',
        token: '123123123:ABCDEF',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const A = {
      ownerId: owner.id,
      projectId: randomUUID(),
      listId: list.id,
      triggerStepId: randomUUID(),
      sendMessageId: randomUUID(),
      hermesMessageId: randomUUID(),
      telegramBotId: telegramBot.id,
    }

    const flowA = await insertFlow(flowsDb, {
      name: 'Flow A',
      ownerId: A.ownerId,
      projectId: A.projectId,
      startStepId: A.triggerStepId,
      steps: [
        {
          id: A.triggerStepId,
          type: 'trigger',
          input: {
            type: 'manual',
            listId: A.listId,
          },
          target: A.sendMessageId,
        },
        {
          id: A.sendMessageId,
          type: 'send_message',
          input: {
            type: 'telegram',
            message: { content: 'Hello, world!', type: 'text' },
            telegramBotId: A.telegramBotId,
            target: {
              // Isso é um ID que o worker vai preencher,
              // porém está aqui manualmente para facilitar
              // o teste
              messageId: A.hermesMessageId,
            },
          },
        },
      ],
    })

    expect(flowA).toMatchObject({
      name: 'Flow A',
      ownerId: A.ownerId,
      projectId: A.projectId,
      startStepId: A.triggerStepId,
      shareCount: 0,
      shareId: null,
      shareSingle: false,
    })

    await services.flows.enableFlowSharing(flowA.id, true, A.ownerId)

    const flowInformation = await services.flows.loadSharedFlowInformation(
      { flowId: flowA.id },
      null,
    )

    expect(flowInformation).toMatchObject(
      [
        {
          id: owner.id,
          name: owner.firstName,
        },
        {
          id: list.id,
          name: list.name,
        },
        {
          id: telegramBot.id,
          name: telegramBot.username,
        },
      ].sort((a, b) => a.name.localeCompare(b.name)),
    )
  })
})
