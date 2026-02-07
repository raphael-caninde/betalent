import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { Constants } from '../../util/consts.js'
import { hermesDb } from '../../util/databases.js'
import { getDefaultDomainWithOwner } from '../../util/get-default-domain.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('Scheduled a broadcast message (with email)', async () => {
  await using setup = await testSetup('Schedule a broadcast message (with email)')

  const projectId = randomUUID()

  const { domain, owner } = await getDefaultDomainWithOwner()

  const leads = await createFakeLeads(owner.id, projectId, 1, {
    telephone: Constants.fakeLeadPhone,
  })

  if (!leads.length) {
    throw new Error('Lead not created')
  }

  const [emailStream] = await setup.services.email.listEmailStreamsByOwnerId(owner.id)
  if (!emailStream) {
    throw new Error('Email stream not created')
  }

  const senderSignature = await hermesDb
    .insertInto('EmailSenderSignatures')
    .returning('id')
    .values({
      name: 'Sender Signature Test',
      domain: domain.id,
      postmarkId: Constants.toolsSignaturePostmark.postmarkId,
      emailAddress: Constants.toolsSignaturePostmark.email,
      confirmed: true,
      ownerId: owner.id,
    })
    .executeTakeFirstOrThrow()

  const delayTime = 5 * 1000
  const message = await setup.services.messages.createMessage(
    {
      emailSenderSignatureId: senderSignature.id,
      emailStreamType: 'broadcasts',
      emailSubject: 'Email broadcast schedule',
      mode: 'individual',
      service: 'individual',
      platform: 'email',
      scheduledAt: new Date(Date.now() + delayTime),
      contents: [
        {
          format: 'text',
          content: '{name} {email}',
        },
      ],
      listIds: [],
      leadIds: leads.map((l) => l.id),
    },
    owner.id,
  )

  await setup.services.messages.isValidMessageToSend(message)
  const response = await setup.sender.sendMessage(message, [], [])
  expect(response).toBeFalsy()
  const beforeProcessSend = new Date()

  const [messageBeforeProcess, messageInstanceBeforeProcess] = await Promise.all([
    hermesDb
      .selectFrom('Messages')
      .where('Messages.id', '=', message.id)
      .selectAll()
      .executeTakeFirstOrThrow(),
    hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.messageId', '=', message.id)
      .selectAll()
      .execute(),
  ])

  expect(messageBeforeProcess.scheduledAt).toBeDefined()
  // No instances should be created before the message is processed from scheduler
  expect(messageInstanceBeforeProcess.length).toBe(0)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  const afterProcessSend = new Date()
  expect(afterProcessSend.getTime() - beforeProcessSend.getTime()).toBeGreaterThan(delayTime)

  const [messageAfterProcess, messageInstance] = await Promise.all([
    hermesDb
      .selectFrom('Messages')
      .where('Messages.id', '=', message.id)
      .selectAll()
      .executeTakeFirstOrThrow(),
    hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.messageId', '=', message.id)
      .selectAll()
      .execute(),
  ])

  expect(messageAfterProcess.scheduledAt).toBeDefined()
  expect(messageInstance.length).toBe(leads.length)

  for (const instance of messageInstance) {
    expect(instance.status).toBe('sent')
  }
})
