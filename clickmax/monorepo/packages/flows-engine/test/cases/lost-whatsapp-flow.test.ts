import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import {
  disconnectLostWhatsappFlows,
  reconnectLostWhatsappFlows,
} from '../../src/core/listeners/whatsapp.js'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

test('Whatsapp flow is correctly closed upon lost instance', async () => {
  await using setup = await testSetup('lost instance whatsapp flow')

  const oldInstanceId = randomUUID()
  const ownerId = randomUUID()
  const pageId = randomUUID()
  const phoneNumber = '5528999772770'
  const projectId = randomUUID()

  const idDebug1 = randomUUID()
  const idTrigger1 = randomUUID()
  const newInstanceId1 = randomUUID()

  const idDebug2 = randomUUID()
  const idSendMessage2 = randomUUID()
  const idTrigger2 = randomUUID()
  const newInstanceId2 = randomUUID()

  // trigger
  const flow1 = await createFlow(
    [
      {
        id: idTrigger1,

        type: 'trigger',
        input: { type: 'whatsapp' },
        triggerEvent: 'hermes.whatsapp.chat.start.v1',
        triggerEventMatch: {
          instanceAllocationId: oldInstanceId,
        },
        target: idDebug1,
      },
      {
        id: idDebug1,
        type: 'debug',
        input: { a: 1 },
      },
    ],
    ownerId,
    projectId,
  )

  // sendMessage
  const flow2 = await createFlow(
    [
      {
        id: idTrigger2,
        type: 'trigger',
        input: { type: 'event' },
        triggerEvent: 'crm.lead.created.v1',
        triggerEventMatch: { pageId: pageId, projectId },
        target: idSendMessage2,
      },
      {
        id: idSendMessage2,
        type: 'send_message',
        input: {
          type: 'whatsapp',
          message: {
            content: 'asd',
            type: 'text',
          },
          whatsappInstanceAllocationId: oldInstanceId,
        },
        target: idDebug2,
      },
      {
        id: idDebug2,
        type: 'debug',
        input: { a: 1 },
      },
    ],
    ownerId,
    projectId,
  )

  // test 1
  {
    await setup.engine.activateFlow(flow1)

    // Sends wrongly disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: randomUUID(),
        phoneNumber,
        ownerId,
      },
    )

    // Sends wrongly disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: oldInstanceId,
        phoneNumber,
        ownerId: randomUUID(),
      },
    )

    let queryFlow = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow1.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow.mode).toBe('active')

    // Sends correct disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: oldInstanceId,
        phoneNumber,
        ownerId,
      },
    )

    queryFlow = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow1.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow.mode).toBe('closed')

    // Sends wrongly REconnect event
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId1,
        phoneNumber: '5528999772771',
        ownerId,
      },
    )

    // wrong owner
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId1,
        phoneNumber,
        ownerId: randomUUID(),
      },
    )

    queryFlow = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow1.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow.mode).toBe('closed')

    // Sends correct disconnect event
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId1,
        phoneNumber,
        ownerId,
      },
    )

    queryFlow = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow1.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow.mode).toBe('active')
  }

  // test 2
  {
    await setup.engine.activateFlow(flow2)

    // Sends wrongly disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: randomUUID(),
        phoneNumber,
        ownerId,
      },
    )

    // Sends wrongly disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: oldInstanceId,
        phoneNumber,
        ownerId: randomUUID(),
      },
    )

    let queryFlow2 = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow2.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow2.mode).toBe('active')

    // Sends correct disconnect event
    await disconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: oldInstanceId,
        phoneNumber,
        ownerId,
      },
    )

    queryFlow2 = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow2.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow2.mode).toBe('closed')

    // Sends wrongly REconnect event
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId2,
        phoneNumber: '5528999772771',
        ownerId,
      },
    )

    // wrong owner
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId2,
        phoneNumber,
        ownerId: randomUUID(),
      },
    )

    queryFlow2 = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow2.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow2.mode).toBe('closed')

    // Sends correct disconnect event
    await reconnectLostWhatsappFlows(
      {
        flowsDb,
        logger: setup.logger,
      },
      {
        allocationId: newInstanceId2,
        phoneNumber,
        ownerId,
      },
    )

    queryFlow2 = await flowsDb
      .selectFrom('Flows')
      .selectAll()
      .where('id', '=', flow2.id)
      .executeTakeFirstOrThrow()

    expect(queryFlow2.mode).toBe('active')
  }

  // expect 1
  {
    const finalSteps1 = await flowsDb
      .selectFrom('FlowsStep')
      .selectAll()
      .where('flowId', '=', flow1.id)
      .execute()

    // Garante que o ID antigo ainda existe
    expect(flow1.startStep).toMatchObject({
      triggerEventMatch: {
        instanceAllocationId: oldInstanceId,
      },
    })

    expect(finalSteps1.find((step) => step.id === idTrigger1)).toStrictEqual({
      id: idTrigger1,
      type: 'trigger',
      dependencies: [],
      input: { type: 'whatsapp' },
      meta: null,
      action: null,
      triggerEvent: 'hermes.whatsapp.chat.start.v1',
      triggerEventMatch: {
        instanceAllocationId: newInstanceId1,
      },
      triggerExtraMatch: null,
      target: idDebug1,
      flowId: flow1.id,
    })

    expect(finalSteps1.find((step) => step.id === idDebug1)).toStrictEqual({
      id: idDebug1,
      type: 'debug',
      dependencies: [],
      input: { a: 1 },
      meta: null,
      action: null,
      triggerEvent: null,
      triggerEventMatch: null,
      triggerExtraMatch: null,
      target: null,
      flowId: flow1.id,
    })
  }

  // expect 2
  {
    const finalSteps2 = await flowsDb
      .selectFrom('FlowsStep')
      .selectAll()
      .where('flowId', '=', flow2.id)
      .execute()

    // Garante que o ID antigo ainda existe
    expect(flow2.steps[1]).toMatchObject({
      input: {
        whatsappInstanceAllocationId: oldInstanceId,
      },
    })

    expect(finalSteps2.find((step) => step.id === idTrigger2)).toStrictEqual({
      id: idTrigger2,
      type: 'trigger',
      dependencies: [],
      input: { type: 'event' },
      meta: null,
      action: null,
      triggerEvent: 'crm.lead.created.v1',
      triggerEventMatch: {
        pageId: pageId,
        projectId,
      },
      triggerExtraMatch: null,
      target: idSendMessage2,
      flowId: flow2.id,
    })

    expect(finalSteps2.find((step) => step.id === idSendMessage2)).toStrictEqual({
      id: idSendMessage2,
      type: 'send_message',
      dependencies: [],
      input: {
        type: 'whatsapp',
        message: {
          content: 'asd',
          type: 'text',
        },
        whatsappInstanceAllocationId: newInstanceId2,
      },
      meta: null,
      action: null,
      triggerEvent: null,
      triggerEventMatch: null,
      triggerExtraMatch: null,
      target: idDebug2,
      flowId: flow2.id,
    })

    expect(finalSteps2.find((step) => step.id === idDebug2)).toStrictEqual({
      id: idDebug2,
      type: 'debug',
      dependencies: [],
      input: { a: 1 },
      meta: null,
      action: null,
      triggerEvent: null,
      triggerEventMatch: null,
      triggerExtraMatch: null,
      target: null,
      flowId: flow2.id,
    })
  }
})
