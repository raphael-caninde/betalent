import { randomUUID } from 'node:crypto'
import EventEmitter, { once } from 'node:events'
import { CMConstants } from '@clickmax/constants'
import { expect, test } from 'vitest'
import { crmDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createTestServer } from '../util/fastify.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('Send telegram+email message case', async () => {
  const idAskEmail = randomUUID()
  const idTrigger = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()
  const idTimeout = randomUUID()
  const idTimeoutAskAgain = randomUUID()
  const idCollectEmail = randomUUID()
  const idCollectAskAgain = randomUUID()
  const idEmailSuccess = randomUUID()
  const idAllMessages = randomUUID()
  const telegramId = 123
  const telegramBotId = randomUUID()
  const emailSenderSignatureId = randomUUID()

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

  await using setup = await testSetup('telegram talk', app.url)

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: { type: 'telegram' },
        triggerEvent: 'hermes.telegram.chat.start.v1',
        triggerEventMatch: { telegramBotId },
        target: idAskEmail,
      },
      {
        id: idAskEmail,
        type: 'send_message',
        input: {
          message: {
            content: 'Qual é o seu email?',
            type: 'text',
          },
          type: 'telegram',
          telegramBotId,
          callback: true,
        },
        target: idTimeout,
      },
      {
        id: idTimeout,
        type: 'timeout',
        input: {
          when: CMConstants.Time.HoursInMillis * 500,
        },
        target: {
          true: idTimeoutAskAgain,
          false: idCollectEmail,
        },
      },
      {
        id: idTimeoutAskAgain,
        type: 'send_message',
        input: {
          message: {
            content: 'Demorou muito!',
            type: 'text',
          },
          type: 'telegram',
          telegramBotId,
        },
        target: idAskEmail,
      },
      {
        id: idCollectEmail,
        type: 'collect',
        input: {
          field: 'email',
        },
        target: {
          false: idCollectAskAgain,
          true: idEmailSuccess,
        },
      },
      {
        id: idCollectAskAgain,
        type: 'send_message',
        input: {
          message: {
            content: 'Email inválido, tente novamente',
            type: 'text',
          },
          type: 'telegram',
          telegramBotId,
        },
        target: idAskEmail,
      },
      {
        id: idEmailSuccess,
        type: 'send_message',
        input: {
          message: {
            content: 'Email salvo com sucesso!',
            type: 'text',
            subject: 'Email salvo',
          },
          type: 'email',
          emailSenderSignatureId,
        },
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  const [lead] = await createFakeLeads(
    ownerId,
    projectId,
    1,
    undefined,
    '2@bilhon.tech',
    telegramId,
  )
  expect(lead!.email).toBe('2@bilhon.tech')

  void setup.eventScourer.insertEvent(
    'hermes.telegram.chat.start.v1',
    {
      chatTid: telegramId,
      telegramBotId,
      leadId: lead!.id,
    },
    { queueTo: setup.eventId },
  )

  // mensagem telegram enviada e criada
  await expect(once(hermes, '/messages')).resolves.toMatchObject([{ platform: 'telegram' }])
  await once(hermes, `/messages/${idAllMessages}/send`)

  // enviou mensagem
  let instanceId!: string
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idAskEmail) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  // mensagem telegram enviada e criada
  await expect(once(hermes, '/messages')).resolves.toMatchObject([{ platform: 'telegram' }])
  await once(hermes, `/messages/${idAllMessages}/send`)

  // bateu o timeout
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeoutAskAgain) {
      break
    }
  }

  // mensagem enviada
  await once(hermes, `/messages/${idAllMessages}/send`)

  // enviou novamente
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idAskEmail) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  // esperando timeout
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  // Reativa o timeout com um email valido
  await setup.engine.resumeInstanceExecution(instanceId, undefined, {
    reply: '  Não é email valido',
  })

  // mensagem telegram enviada e criada
  await expect(once(hermes, '/messages')).resolves.toMatchObject([{ platform: 'telegram' }])
  await once(hermes, `/messages/${idAllMessages}/send`)

  // bateu mensagem invalida
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idCollectAskAgain) {
      break
    }
  }

  // mensagem enviada
  await once(hermes, `/messages/${idAllMessages}/send`)

  // enviou novamente
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idAskEmail) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  // esperando timeout
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  // Reativa o timeout com um email valido
  await setup.engine.resumeInstanceExecution(instanceId, undefined, {
    reply: '  Meu email é 1@bilhon.tech',
  })

  // mensagem criada e enviada (email dessa vez)
  await expect(once(hermes, '/messages')).resolves.toMatchObject([{ platform: 'email' }])
  await once(hermes, `/messages/${idAllMessages}/send`)

  // bateu mensagem valida
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idEmailSuccess) {
      break
    }
  }

  // lead tem o email
  const leadUpdated = await crmDb
    .selectFrom('Leads')
    .where('id', '=', lead!.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(leadUpdated.email).toBe('1@bilhon.tech')
})
