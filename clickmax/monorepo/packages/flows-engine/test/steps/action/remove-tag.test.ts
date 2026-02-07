import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { handleStep } from '../../../src/steps/base.js'
import { ProcessorContext } from '../../../src/util/types.js'
import { crmDb, flowsDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'
import { createFakeLeads } from '../../util/leads.js'

describe('tests removeTag action step', async () => {
  test('tests removeTag action step', async () => {
    await using setup = await testSetup('removeTag action step')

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

    //aplica a tag na lead 1
    await crmDb.insertInto('AppliedTags').values({ leadId: lead!.id, tagId: tag.id }).execute()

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
          action: 'removeTag',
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
      .where('leadId', 'in', [lead!.id, lead2!.id])
      .execute()

    // tests data changed
    expect(tagsApplied.length).toStrictEqual(0)
  })

  test('tests removeTags action step', async () => {
    await using setup = await testSetup('removeTags action step')

    const idTrigger = randomUUID()
    const idAction = randomUUID()
    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [lead, lead2, lead3] = await createFakeLeads(ownerId, projectId, 3)

    const [tag1, tag2, tag3] = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values([
        {
          name: 'test-tag-1',
          ownerId,
        },
        {
          name: 'test-tag-2',
          ownerId,
        },
        {
          name: 'test-tag-3',
          ownerId,
        },
      ])
      .execute()

    // apply
    // tag1 na lead1
    // tag1 e tag2 na lead2
    // tag3 na lead3
    await crmDb
      .insertInto('AppliedTags')
      .values([
        { leadId: lead!.id, tagId: tag1!.id },
        { leadId: lead2!.id, tagId: tag1!.id },
        { leadId: lead2!.id, tagId: tag2!.id },
        { leadId: lead3!.id, tagId: tag3!.id },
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
          input: {
            type: 'manual',
            listId: list.id,
          },
          target: idAction,
        },
        {
          id: idAction,
          action: 'removeTag',
          type: 'action',
          input: {
            tagId: [tag1!.id, tag2!.id],
          },
        },
      ],
      ownerId,
      projectId,
    )

    // active flow
    await flowsDb
      .updateTable('Flows')
      .set('mode', 'active')
      .where('id', '=', flow.id)
      .executeTakeFirstOrThrow()

    // create instances
    const [instance1, instance2, instance3] = await flowsDb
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
        {
          flowId: flow.id,
          positionId: idAction,
          state: { leadId: lead3!.id },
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
        .where('leadId', 'in', [lead!.id, lead2!.id, lead3!.id])
        .execute()

      // expect lead1 not have tag applied
      // expect lead2 and lead3 not to be affected
      expect(tagsApplied.length).toStrictEqual(3)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag1!.id)
      expect(tagsApplied[1]?.leadId).toStrictEqual(lead2!.id)
      expect(tagsApplied[1]?.tagId).toStrictEqual(tag2!.id)
      expect(tagsApplied[2]?.leadId).toStrictEqual(lead3!.id)
      expect(tagsApplied[2]?.tagId).toStrictEqual(tag3!.id)
    }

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

    // before lead2 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead!.id, lead2!.id, lead3!.id])
        .execute()

      //expect lead2 not have tag applied
      expect(tagsApplied.length).toStrictEqual(1)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead3!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag3!.id)
    }

    const result3 = await handleStep(
      flow.steps.find((step) => step.id === idAction)!,
      [instance3!.id],
      context,
    )
    for await (const data of result3) {
      expect(data).toStrictEqual({
        instanceId: instance3!.id,
        next: 'continue',
      })
    }

    // before lead3 processor
    {
      const tagsApplied = await crmDb
        .selectFrom('AppliedTags')
        .select(['leadId', 'tagId'])
        .where('leadId', 'in', [lead!.id, lead2!.id, lead3!.id])
        .execute()

      // expect lead3 not to be affected
      expect(tagsApplied.length).toStrictEqual(1)
      expect(tagsApplied[0]?.leadId).toStrictEqual(lead3!.id)
      expect(tagsApplied[0]?.tagId).toStrictEqual(tag3!.id)
    }
  })
})
