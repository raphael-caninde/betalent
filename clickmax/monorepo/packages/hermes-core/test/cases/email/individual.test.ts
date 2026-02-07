import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { Constants } from '../../util/consts.js'
import { hermesDb } from '../../util/databases.js'
import { getDefaultDomainWithOwner } from '../../util/get-default-domain.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('Activates flow and create a instance when the correct event is emitted (email)', async () => {
  await using setup = await testSetup('simple individual email message')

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

  const message = await setup.services.messages.createMessage(
    {
      emailSenderSignatureId: senderSignature.id,
      emailStreamType: 'broadcasts',
      emailSubject: 'TEST CASES EMAIL INDIVIDUAL',
      mode: 'individual',
      service: 'individual',
      platform: 'email',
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
  expect(response).toBeTruthy()

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  const resolvedMessage = await setup.services.messages.getMessageById(message.id, owner.id)
  expect(message.lastSentAt).toBeDefined()

  const messageInstances = await hermesDb
    .selectFrom('MessageInstances')
    .where('messageId', '=', resolvedMessage.id)
    .selectAll()
    .execute()

  for (const instance of messageInstances) {
    // Assegurar que a mensagem foi processada, seja de forma bem-sucedida ou não.
    expect(instance.status).toBe('sent')
  }
})
