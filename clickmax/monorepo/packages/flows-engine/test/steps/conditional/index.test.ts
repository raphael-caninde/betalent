import { randomUUID } from 'node:crypto'
import { describe, test } from 'vitest'
import { crmDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFakeLeads } from '../../util/leads.js'
import { runTestConditional } from './base.js'

describe('Run each conditional', () => {
  test.concurrent('matchLeadAttribute', async () => {
    await using setup = await testSetup('matchLeadAttribute')

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [leadTrue, leadFalse] = await createFakeLeads(ownerId, projectId, 2)

    await runTestConditional({
      setup,
      ownerId,
      projectId,
      statement: {
        type: 'matchLeadAttribute',
        name: 'email',
        value: leadTrue!.email,
      },
      false: { leadId: leadFalse!.id },
      true: { leadId: leadTrue!.id },
    })
  })

  test.concurrent('matchStateVariable', async () => {
    await using setup = await testSetup('matchStateVariable')

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [leadTrue, leadFalse] = await createFakeLeads(ownerId, projectId, 2)

    const field = '1'
    const trueValue = '2'
    const falseValue = '3'

    await runTestConditional({
      setup,
      ownerId,
      projectId,
      statement: {
        type: 'matchStateVariable',
        name: field.toString(),
        value: trueValue,
      },
      false: {
        leadId: leadFalse!.id,
        instanceState: { [field]: falseValue },
      },
      true: {
        leadId: leadTrue!.id,
        instanceState: { [field]: trueValue },
      },
    })
  })

  test.concurrent('tagApplied', async () => {
    await using setup = await testSetup('tagApplied')

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [leadTrue, leadFalse] = await createFakeLeads(ownerId, projectId, 2)

    const tag = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values({
        name: 'test-tag',
        ownerId,
      })
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('AppliedTags')
      .values({
        leadId: leadTrue!.id,
        tagId: tag.id,
      })
      .execute()

    await runTestConditional({
      setup,
      ownerId,
      projectId,
      statement: {
        type: 'tagApplied',
        tagId: tag.id,
      },
      false: {
        leadId: leadFalse!.id,
      },
      true: {
        leadId: leadTrue!.id,
      },
    })
  })

  test.concurrent('belongsToList', async () => {
    await using setup = await testSetup('belongsToList')

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const [leadTrue, leadFalse] = await createFakeLeads(ownerId, projectId, 2)

    const tag = await crmDb
      .insertInto('Tags')
      .returningAll()
      .values({
        name: 'test-tag',
        ownerId,
      })
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('AppliedTags')
      .values({
        leadId: leadTrue!.id,
        tagId: tag.id,
      })
      .execute()

    const list = await crmDb
      .insertInto('Lists')
      .values({
        description: 'asd',
        filter: {
          tags: [tag.id],
        },
        name: 'asdasd',
        ownerId,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await runTestConditional({
      setup,
      ownerId,
      projectId,
      statement: {
        type: 'belongsToList',
        listId: list.id,
      },
      false: {
        leadId: leadFalse!.id,
      },
      true: {
        leadId: leadTrue!.id,
      },
    })
  })
})
