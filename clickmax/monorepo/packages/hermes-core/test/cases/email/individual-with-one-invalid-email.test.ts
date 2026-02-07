import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { Constants } from '../../util/consts.js'
import { hermesDb } from '../../util/databases.js'
import { getDefaultDomainWithOwner } from '../../util/get-default-domain.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('Activates flow and create a instance when the correct event is emitted (with invalid email)', async () => {
  await using setup = await testSetup('simple individual email message (with invalid email)')

  const projectId = randomUUID()

  const { domain, owner } = await getDefaultDomainWithOwner()

  const invalidEmail = 'invalid-email'
  const leadsValid = await createFakeLeads(owner.id, projectId, 1, {
    telephone: Constants.fakeLeadPhone,
  })
  const leadsInvalid = await createFakeLeads(owner.id, projectId, 1, {
    email: invalidEmail,
    telephone: Constants.fakeLeadPhone,
  })

  const leads = [...leadsValid, ...leadsInvalid]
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
      emailSubject: 'TEST CASES EMAIL INVIDUAL WITH ONE INVALID EMAIL',
      mode: 'individual',
      service: 'individual',
      platform: 'email',
      contents: [
        {
          format: 'text',
          content: 'Testando envio de email',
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

  for (const messageInstance of messageInstances) {
    const lead = leads.find((lead) => lead.id === messageInstance.leadId)
    expect(lead).toBeDefined()

    if (lead!.email === invalidEmail) {
      expect(messageInstance.status).toBe('failed')
    } else {
      expect(messageInstance.status).toBe('sent')
    }
  }
})
