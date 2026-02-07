import { randomUUID } from 'node:crypto'
import EventEmitter, { once } from 'node:events'
import { expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createTestServer } from '../util/fastify.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('Goes to `default` target without nextTargetKey', async () => {
  const hermes = new EventEmitter()

  await using app = await createTestServer(async (app) => {
    app.all('/*', async (req) => {
      // console.log(req.url, req.body)
      hermes.emit(req.url, req.body)

      // this is the best mock ever made
      if (req.url === '/messages' || req.url === `/messages/${idAllMessages}`) {
        return { id: idAllMessages }
      }

      return true
    })
  })

  await using setup = await testSetup('next target default', app.url)

  const idAllMessages = randomUUID()
  const idDebugA = randomUUID()
  const idDebugB = randomUUID()
  const idDebugDefault = randomUUID()
  const idSendMessage = randomUUID()
  const idTrigger = randomUUID()
  const instanceAllocationId = randomUUID()
  const nidButtonA = '5nY18qW312E6H0zY'
  const nidButtonB = 'CAESowitt7i1gUW2'
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const flow = await createFlow(
    [
      {
        id: idTrigger,

        type: 'trigger',
        input: { type: 'whatsapp' },
        triggerEvent: 'hermes.whatsapp.chat.start.v1',
        triggerEventMatch: {
          instanceAllocationId: instanceAllocationId,
        },
        target: idSendMessage,
      },
      {
        id: idSendMessage,
        type: 'send_message',
        input: {
          type: 'whatsapp',
          callback: true,
          message: {
            type: 'button',
            content: 'Qual botão você quer?',
            buttons: [
              { id: nidButtonA, label: 'A' },
              { id: nidButtonB, label: 'B' },
            ],
          },
        },
        target: {
          [nidButtonA]: idDebugA,
          [nidButtonB]: idDebugB,
          default: idDebugDefault,
        },
      },
      {
        id: idDebugA,
        type: 'debug',
        input: { run: 'A' },
      },
      {
        id: idDebugB,
        type: 'debug',
        input: { run: 'B' },
      },
      {
        id: idDebugDefault,
        type: 'debug',
        input: { run: 'D' },
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  // Não clicou em nada
  {
    const [lead] = await createFakeLeads(ownerId, projectId, 1)

    void setup.eventScourer.insertEvent(
      'hermes.whatsapp.chat.start.v1',
      {
        telephone: lead!.telephone,
        instanceAllocationId: instanceAllocationId,
        leadId: lead!.id,
      },
      { queueTo: setup.eventId },
    )

    // chamou a rota de criar e enviar mensagem
    await once(hermes, `/messages/${idAllMessages}/send`)

    // enviou mensagem
    let instanceId!: string
    for await (const [job] of setup.worker.listen('job-end')) {
      if (job.data.stepId === idSendMessage) {
        instanceId = job.data.instanceIds[0]!
        break
      }
    }

    // reativa sem nada
    await setup.engine.resumeInstanceExecution(instanceId, undefined, {
      reply: 'não entendi',
    })

    // rodou o debug D
    for await (const [job] of setup.worker.listen('job-end')) {
      if (job.data.stepId === idDebugDefault) {
        instanceId = job.data.instanceIds[0]!
        break
      }
    }

    // valida q chegou o step B
    const instance = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instance.positionId).toBe(idDebugDefault)
  }
})
