import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import type { StepSchema } from '@clickmax/flows-elements'
import { expect, test } from 'vitest'
import { createTestFastifyInstance } from '../../util/test/fastify.js'

test('Serializes and deserializes correctly a flow', async () => {
  await using app = await createTestFastifyInstance()

  const ownerId = randomUUID()
  const projectId = randomUUID()
  const startStepId = randomUUID()
  const listId = randomUUID()
  const actionId = randomUUID()
  const botId = randomUUID()
  const sequenceId = randomUUID()
  const sequenceChild1Id = randomUUID()
  const sequenceChild2Id = randomUUID()
  const sequenceChild3Id = randomUUID()
  const sequenceChild4Id = randomUUID()
  const sequenceChild5Id = randomUUID()
  const actionStepId = randomUUID()
  const tagId = randomUUID()
  const emailSenderSignatureId = randomUUID()

  const flow = await app.apiServices.flows.createFlow(
    {
      name: 'flow test',
      projectId,
    },
    ownerId,
  )

  const response = await app.inject({
    method: 'POST',
    path: `/engine/flows/${flow.id}/edit`,
    headers: {
      [TestUserHeader]: ownerId,
    },
    body: {
      startStepId,
      steps: [
        {
          id: startStepId,
          type: 'trigger',
          input: { listId, type: 'scheduled', date: new Date() },
          meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
          target: actionId,
        },
        {
          type: 'action',
          action: 'addContactToList',
          id: actionId,
          target: sequenceId,
          input: { listId },
          meta: { position: { x: 1, y: -2 }, data: { a: 3, b: [{ a: 5 }] } },
        },
        {
          type: 'sequence',
          id: sequenceId,
          meta: {
            position: { x: -68.26923076923073, y: -105.92307692307688 },
            data: { type: 'telegram', botId },
          },
          input: {
            stepIds: [
              sequenceChild1Id,
              sequenceChild2Id,
              sequenceChild3Id,
              sequenceChild4Id,
              sequenceChild5Id,
            ],
          },
          target: sequenceChild1Id,
        },
        {
          type: 'send_message',
          id: sequenceChild1Id,
          input: {
            type: 'email',
            emailSenderSignatureId,
            message: { type: 'text', subject: 'subject', content: 'Uma pagina foi acessada' },
          },
          meta: { hide: true },
          target: sequenceChild2Id,
        },
        {
          type: 'send_message',
          id: sequenceChild2Id,
          input: {
            type: 'email',
            emailSenderSignatureId,
            message: { type: 'text', subject: 'subject', content: 'Uma pagina foi acessada!!!' },
          },
          meta: { hide: true },
          target: sequenceChild3Id,
        },
        {
          type: 'send_message',
          id: sequenceChild3Id,
          input: {
            emailSenderSignatureId,
            type: 'email',
            message: { type: 'text', subject: 'subject', content: 'ok...' },
          },
          meta: { hide: true },
          target: sequenceChild4Id,
        },
        {
          type: 'delay',
          id: sequenceChild4Id,
          input: { when: 10 },
          meta: { hide: true },
          target: sequenceChild5Id,
        },
        {
          type: 'delay',
          id: sequenceChild5Id,
          input: { when: 10 },
          meta: { hide: true },
          target: actionStepId,
        },
        {
          type: 'action',
          id: actionStepId,
          meta: { position: { x: 234.80769230769226, y: 22.538461538461586 } },
          action: 'addTag',
          input: { tagId },
        },
      ] satisfies StepSchema[],
    },
  })

  expect(response.json()).toStrictEqual({
    id: flow.id,
    name: 'flow test',
    importedId: '',
    mode: 'draft',
    modeMeta: {},
    category: 'outro',
    projectId,
    ownerId,
    shareCount: 0,
    shareId: '',
    shareSingle: false,
    createdAt: expect.any(String),
    updatedAt: expect.any(String),
    steps: [
      {
        id: startStepId,
        type: 'trigger',
        input: { listId, type: 'scheduled', date: expect.any(String) },
        meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
        target: actionId,
      },
      {
        type: 'action',
        action: 'addContactToList',
        id: actionId,
        target: sequenceId,
        input: { listId },
        meta: { position: { x: 1, y: -2 }, data: { a: 3, b: [{ a: 5 }] } },
      },
      {
        type: 'sequence',
        id: sequenceId,
        meta: {
          position: { x: -68.26923076923073, y: -105.92307692307688 },
          data: { type: 'telegram', botId },
        },
        input: {
          stepIds: [
            sequenceChild1Id,
            sequenceChild2Id,
            sequenceChild3Id,
            sequenceChild4Id,
            sequenceChild5Id,
          ],
        },
        target: sequenceChild1Id,
      },
      {
        type: 'send_message',
        id: sequenceChild1Id,
        input: {
          type: 'email',
          emailSenderSignatureId,
          message: { type: 'text', subject: 'subject', content: 'Uma pagina foi acessada' },
        },
        meta: { hide: true },
        target: sequenceChild2Id,
      },
      {
        type: 'send_message',
        id: sequenceChild2Id,
        input: {
          type: 'email',
          emailSenderSignatureId,
          message: { type: 'text', subject: 'subject', content: 'Uma pagina foi acessada!!!' },
        },
        meta: { hide: true },
        target: sequenceChild3Id,
      },
      {
        type: 'send_message',
        id: sequenceChild3Id,
        input: {
          emailSenderSignatureId,
          type: 'email',
          message: { type: 'text', subject: 'subject', content: 'ok...' },
        },
        meta: { hide: true },
        target: sequenceChild4Id,
      },
      {
        type: 'delay',
        id: sequenceChild4Id,
        input: { when: 10 },
        meta: { hide: true },
        target: sequenceChild5Id,
      },
      {
        type: 'delay',
        id: sequenceChild5Id,
        input: { when: 10 },
        meta: { hide: true },
        target: actionStepId,
      },
      {
        type: 'action',
        id: actionStepId,
        meta: { position: { x: 234.80769230769226, y: 22.538461538461586 } },
        action: 'addTag',
        input: { tagId: [tagId] },
      },
    ],
    icon: '',
    goal: '',
    useCases: '',
    scheduledJobId: '',
    startStepId: startStepId,
  })
})
