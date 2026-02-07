import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { handleStep } from '../../../src/steps/base.js'
import { ProcessorContext } from '../../../src/util/types.js'
import { crmDb, flowsDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'
import { createFakeLeads } from '../../util/leads.js'

describe('tests addTag action step', async () => {
  test('tests addTag action step', async () => {
    await using setup = await testSetup('addTag action step')

    const idTrigger = randomUUID()
    const idAction = randomUUID()
    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [lead] = await createFakeLeads(ownerId, projectId, 1)

    const tag = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values({
        name: 'test-tag',
        ownerId,
      })
      .executeTakeFirstOrThrow()

    const list = await crmDb
      .insertInto('Lists')
      .values({
        ownerId,
        description: 'test',
        name: 'test stream',
        filter: { projects: [projectId] },
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const flow = await createFlow(
      [
        {
          id: idTrigger,
          type: 'trigger',
          input: {
            type: 'manual',
            listId: list.id,
          },
          target: idAction,
        },
        {
          id: idAction,
          action: 'addTag',
          type: 'action',
          input: {
            tagId: tag.id,
          },
        },
      ],
      ownerId,
      projectId,
    )

    // ativa o flow
    await flowsDb
      .updateTable('Flows')
      .set('mode', 'active')
      .where('id', '=', flow.id)
      .executeTakeFirstOrThrow()

    // cria a instance
    const instance = await flowsDb
      .insertInto('FlowInstances')
      .values({
        flowId: flow.id,
        positionId: idAction,
        state: { leadId: lead!.id },
        ownerId,
        history: [idTrigger],
        status: 'queued',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const context = new ProcessorContext(setup.logger, flowsDb, crmDb, process.env as any, null)

    // executa a step
    const result = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance.id],
      context,
    )

    // tests instance result
    for await (const data of result) {
      expect(data).toStrictEqual({
        instanceId: instance.id,
        next: 'continue',
      })
    }

    const tagsApplied = await crmDb
      .selectFrom('AppliedTags')
      .select('leadId')
      .where('tagId', '=', tag.id)
      .where('leadId', '=', lead!.id)
      .execute()

    // tests data changed
    expect(tagsApplied.length).toStrictEqual(1)
  })

  test('tests addTags action step', async () => {
    await using setup = await testSetup('addTags action step')

    const idTrigger = randomUUID()
    const idAction = randomUUID()
    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [lead, lead2] = await createFakeLeads(ownerId, projectId, 2)

    const tag = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values({
        name: 'test-tag',
        ownerId,
      })
      .executeTakeFirstOrThrow()

    // lead2 ja com a tag aplicada
    await crmDb.insertInto('AppliedTags').values({ leadId: lead2!.id, tagId: tag.id }).execute()

    const list = await crmDb
      .insertInto('Lists')
      .values({
        ownerId,
        description: 'test',
        name: 'test stream',
        filter: { projects: [projectId] },
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const flow = await createFlow(
      [
        {
          id: idTrigger,
          type: 'trigger',
          input: {
            type: 'manual',
            listId: list.id,
          },
          target: idAction,
        },
        {
          id: idAction,
          action: 'addTag',
          type: 'action',
          input: {
            tagId: [tag.id],
          },
        },
      ],
      ownerId,
      projectId,
    )

    // ativa o flow
    await flowsDb
      .updateTable('Flows')
      .set('mode', 'active')
      .where('id', '=', flow.id)
      .executeTakeFirstOrThrow()

    // cria as instances
    const [instance1, instance2] = await flowsDb
      .insertInto('FlowInstances')
      .values([
        {
          flowId: flow.id,
          positionId: idAction,
          state: { leadId: lead!.id },
          ownerId,
          history: [idTrigger],
          status: 'queued',
        },
        {
          flowId: flow.id,
          positionId: idAction,
          state: { leadId: lead2!.id },
          ownerId,
          history: [idTrigger],
          status: 'queued',
        },
      ])
      .returningAll()
      .execute()

    const context = new ProcessorContext(setup.logger, flowsDb, crmDb, process.env as any, null)

    // executa a step
    const result = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance1!.id],
      context,
    )
    for await (const data of result) {
      expect(data).toStrictEqual({
        instanceId: instance1!.id,
        next: 'continue',
      })
    }

    // before lead1 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead!.id, lead2!.id])
        .execute()

      // expect lead1 and lead2 have tag applied
      expect(tagsApplied.length).toStrictEqual(2)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag.id)
      expect(tagsApplied[1]?.leadId).toStrictEqual(lead!.id)
      expect(tagsApplied[1]?.tagId).toStrictEqual(tag.id)
    }

    // executa a step
    const result2 = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance2!.id],
      context,
    )
    for await (const data of result2) {
      expect(data).toStrictEqual({
        instanceId: instance2!.id,
        next: 'continue',
      })
    }

    // before lead1 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead!.id, lead2!.id])
        .execute()

      // expect not to be affected
      expect(tagsApplied.length).toStrictEqual(2)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag.id)
      expect(tagsApplied[1]?.leadId).toStrictEqual(lead!.id)
      expect(tagsApplied[1]?.tagId).toStrictEqual(tag.id)
    }
  })

  test('tests addTags action step with multiple tags', async () => {
    await using setup = await testSetup('addTags action multiple tags step')

    const idTrigger = randomUUID()
    const idAction = randomUUID()
    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [lead1, lead2] = await createFakeLeads(ownerId, projectId, 2)

    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values([
        { name: 'test-tag', ownerId },
        { name: 'test-tag-2', ownerId },
      ])
      .execute()

    // lead2 ja com a tag1 aplicada
    // lead1 ja com a tag2 aplicada
    await crmDb
      .insertInto('AppliedTags')
      .values([
        { leadId: lead2!.id, tagId: tag1!.id },
        { leadId: lead1!.id, tagId: tag2!.id },
      ])
      .execute()

    const list = await crmDb
      .insertInto('Lists')
      .values({
        ownerId,
        description: 'test',
        name: 'test stream',
        filter: { projects: [projectId] },
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const flow = await createFlow(
      [
        {
          id: idTrigger,
          type: 'trigger',
          input: { type: 'manual', listId: list.id },
          target: idAction,
        },
        {
          id: idAction,
          action: 'addTag',
          type: 'action',
          input: { tagId: [tag1!.id, tag2!.id] },
        },
      ],
      ownerId,
      projectId,
    )

    // ativa o flow
    await flowsDb
      .updateTable('Flows')
      .set('mode', 'active')
      .where('id', '=', flow.id)
      .executeTakeFirstOrThrow()

    // cria as instances
    const [instance1, instance2] = await flowsDb
      .insertInto('FlowInstances')
      .values([
        {
          flowId: flow.id,
          positionId: idAction,
          state: { leadId: lead1!.id },
          ownerId,
          history: [idTrigger],
          status: 'queued',
        },
        {
          flowId: flow.id,
          positionId: idAction,
          state: { leadId: lead2!.id },
          ownerId,
          history: [idTrigger],
          status: 'queued',
        },
      ])
      .returningAll()
      .execute()

    const context = new ProcessorContext(setup.logger, flowsDb, crmDb, process.env as any, null)

    // executa a step
    const result = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance1!.id],
      context,
    )
    for await (const data of result) {
      expect(data).toStrictEqual({
        instanceId: instance1!.id,
        next: 'continue',
      })
    }

    // before lead1 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead1!.id, lead2!.id])
        .execute()

      // expect lead1 to have tag1 and tag2
      // expect lead2 to have tag1
      expect(tagsApplied.length).toStrictEqual(3)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag1!.id)
      expect(tagsApplied[1]?.leadId).toStrictEqual(lead1!.id)
      expect(tagsApplied[1]?.tagId).toStrictEqual(tag2!.id)
      expect(tagsApplied[2]?.leadId).toStrictEqual(lead1!.id)
      expect(tagsApplied[2]?.tagId).toStrictEqual(tag1!.id)
    }

    // executa a step
    const result2 = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance2!.id],
      context,
    )
    for await (const data of result2) {
      expect(data).toStrictEqual({
        instanceId: instance2!.id,
        next: 'continue',
      })
    }

    // before lead1 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead1!.id, lead2!.id])
        .execute()

      // expect lead1 to have tag1 and tag2
      // expect lead2 to have tag1 and tag2
      expect(tagsApplied.length).toStrictEqual(4)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag1!.id)
      expect(tagsApplied[1]?.leadId).toStrictEqual(lead1!.id)
      expect(tagsApplied[1]?.tagId).toStrictEqual(tag2!.id)
      expect(tagsApplied[2]?.leadId).toStrictEqual(lead1!.id)
      expect(tagsApplied[2]?.tagId).toStrictEqual(tag1!.id)
      expect(tagsApplied[3]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[3]?.tagId).toStrictEqual(tag2!.id)
    }
  })
})
