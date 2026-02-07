import { randomUUID } from 'node:crypto'
import { insertFlow } from '@clickmax/flows-engine'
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

    const A = {
      ownerId: randomUUID(),
      projectId: randomUUID(),
      triggerStepId: randomUUID(),
      listId: randomUUID(),
      sendMessageId: randomUUID(),
      hermesMessageId: randomUUID(),
      telegramBotId: randomUUID(),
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

    const B = {
      projectId: randomUUID(),
      listId: randomUUID(),
      ownerId: randomUUID(),
      telegramBotId: randomUUID(),
    }

    try {
      await services.flows.importSharedFlow({ flowId: flowA.id }, {} as any, B.ownerId, null)
      expect.fail('Should not import non shared flow')
    } catch (error: any) {
      expect(error.message).toBe('no result')
    }

    const flowAShareId = await services.flows.enableFlowSharing(flowA.id, true, A.ownerId)

    let sharedFlow = await services.flows.getSharedFlow({ shareId: flowAShareId })
    expect(sharedFlow).toMatchObject({
      name: 'Flow A',
      ownerId: A.ownerId,
      projectId: A.projectId,
      startStepId: A.triggerStepId,

      // Id presente e share count privado
      shareCount: -1,
      shareId: flowAShareId,
      shareSingle: true,
    })

    try {
      await services.flows.importSharedFlow(
        { flowId: flowA.id },
        {
          name: 'Flow B',
          projectId: B.projectId,
          stepOverrides: [
            {
              id: A.triggerStepId,
              input: {
                listId: B.listId,
              },
            },
            {
              id: A.sendMessageId,
              input: {
                // simula dado faltando
                // telegramBotId: B.telegramBotId
              },
            },
          ],
        },
        B.ownerId,
        null,
      )
    } catch (error: any) {
      expect(error.message).toBe(`Missing input.telegramBotId in step ${A.sendMessageId}`)
    }

    const shared = await services.flows.importSharedFlow(
      { flowId: flowA.id },
      {
        name: 'Flow B',
        projectId: B.projectId,
        stepOverrides: [
          {
            id: A.triggerStepId,
            input: {
              listId: B.listId,
            },
          },
          {
            id: A.sendMessageId,
            input: {
              telegramBotId: B.telegramBotId,
            },
          },
        ],
      },
      B.ownerId,
      null,
    )

    expect(shared).toMatchObject({
      name: 'Flow B',
      ownerId: B.ownerId,
      projectId: B.projectId,
      startStepId: expect.any(String),
      shareCount: 0,
      shareId: null,
      shareSingle: false,
    })

    expect(shared.steps).toHaveLength(2)
    expect(shared.steps.find((s) => s.type === 'trigger')).toMatchObject({
      type: 'trigger',
      input: {
        type: 'manual',
        listId: B.listId,
      },
    })

    expect(shared.steps.find((s) => s.type === 'send_message')).toMatchObject({
      type: 'send_message',
      input: {
        type: 'telegram',
        message: { content: 'Hello, world!', type: 'text' },
        telegramBotId: B.telegramBotId,
      },
    })

    // messageId foi removido
    expect(shared.steps.find((s) => s.type === 'send_message')!.input.target).toStrictEqual({})

    // flow inicial foi fechado para compartilhamento
    sharedFlow = await services.flows.getFlowById(flowA.id, A.ownerId, null)
    expect(sharedFlow).toMatchObject({
      name: 'Flow A',
      ownerId: A.ownerId,
      projectId: A.projectId,
      startStepId: A.triggerStepId,

      // 1 imports, sem id
      shareCount: 1,
      shareId: null,
      shareSingle: false,
    })

    // nenhum uuid do flow original deve estar presente
    const uuids = Object.values(A)
    const flowBJson = JSON.stringify(shared)

    for (const uuid of uuids) {
      expect(flowBJson).not.includes(uuid)
    }
  })

  it('should get shared flow details', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const user = await apiDb
      .insertInto('Users')
      .values({
        password: randomUUID(),
        firstName: 'Paulo',
        lastName: 'Santana',
        email: 'paulo@bilhon.com',
        imageUrl: 'https://image.user.com',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const project = await apiDb
      .insertInto('Projects')
      .values({
        name: randomUUID(),
        slug: randomUUID(),
        ownerId: user.id,
        imageCoverUrl: 'https://image.com',
        imageIconUrl: 'https://image.com',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const A = {
      ownerId: user.id,
      projectId: project.id,
      triggerStepId: randomUUID(),
      listId: randomUUID(),
      sendMessageId: randomUUID(),
      hermesMessageId: randomUUID(),
      telegramBotId: randomUUID(),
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

    const B = {
      projectId: randomUUID(),
      listId: randomUUID(),
      ownerId: randomUUID(),
      telegramBotId: randomUUID(),
    }

    try {
      await services.flows.importSharedFlow({ flowId: flowA.id }, {} as any, B.ownerId, null)
      expect.fail('Should not import non shared flow')
    } catch (error: any) {
      expect(error.message).toBe('no result')
    }

    const flowAShareId = await services.flows.enableFlowSharing(flowA.id, true, A.ownerId)

    const sharedFlow = await services.flows.getSharedFlow({ shareId: flowAShareId })
    const sharedFlowDetails = await services.flows.getSharedFlowDetails(
      sharedFlow.projectId,
      sharedFlow.ownerId,
    )

    expect(sharedFlowDetails.owner.firstName).toBe(user.firstName)
    expect(sharedFlowDetails.owner.lastName).toBe(user.lastName)
    expect(sharedFlowDetails.owner.imageUrl).toBe(user.imageUrl)
    expect(sharedFlowDetails.project.name).toBe(project.name)
    expect(sharedFlowDetails.project.imageIconUrl).toBe(project.imageIconUrl)
    expect(sharedFlowDetails.project.imageCoverUrl).toBe(project.imageCoverUrl)
  })
})
