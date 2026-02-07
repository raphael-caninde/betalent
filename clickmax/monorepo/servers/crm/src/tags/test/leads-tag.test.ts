import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createFakeLeads } from '../../util/tests/leads.js'

describe('applyTagToLeads', () => {
  test('should apply tag to leads', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id)
    const leadIds = leads.map((lead) => lead.id)

    const tag = await services.tags.createTag({ name: 'tag1' }, owner.id)

    await services.tags.applyTagToLeads(leadIds, tag.id)

    const tagsApplied = await crmDb
      .selectFrom('AppliedTags')
      .select('leadId')
      .where('tagId', '=', tag.id)
      .where('leadId', 'in', leadIds)
      .execute()

    expect(tagsApplied).toHaveLength(leadIds.length)

    // apply tag again
    const appliedAgain = await services.tags.applyTagToLeads(leadIds, tag.id)

    expect(appliedAgain.applied).toBe(0)

    await services.tags.deleteTagFromLeads(leadIds, tag.id)

    const tagsAppliedAfterRemove = await crmDb
      .selectFrom('AppliedTags')
      .select('leadId')
      .where('tagId', '=', tag.id)
      .where('leadId', 'in', leadIds)
      .execute()

    expect(tagsAppliedAfterRemove).toHaveLength(0)
  })

  test('should apply tags to lead', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead] = await createFakeLeads(owner.id, null, 1)

    const tags = [
      await services.tags.createTag({ name: 'tag1' }, owner.id),
      await services.tags.createTag({ name: 'tag2' }, owner.id),
    ]

    const tagIds = tags.map((tag) => tag.id)

    await services.tags.applyTagsToLead(lead!.id, tagIds)

    const tagsApplied = await crmDb
      .selectFrom('AppliedTags')
      .select('tagId')
      .where('leadId', '=', lead!.id)
      .where(
        'tagId',
        'in',
        tags.map((tag) => tag.id),
      )
      .execute()

    expect(tagsApplied).toHaveLength(tags.length)

    // apply tags again
    const appliedAgain = await services.tags.applyTagsToLead(lead!.id, tagIds)

    expect(appliedAgain.applied).toBe(0)

    await services.tags.deleteTagsFromLead(lead!.id, tagIds)

    const tagsAppliedAfterRemove = await crmDb
      .selectFrom('AppliedTags')
      .select('tagId')
      .where('tagId', 'in', tagIds)
      .where('leadId', '=', lead!.id)
      .execute()

    expect(tagsAppliedAfterRemove).toHaveLength(0)
  })

  test('should get or create tags', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const tagNames = ['StartBet', 'Tag2']

    const capturedTags = await services.tags.getOrCreateTags(owner.id, tagNames)

    expect(capturedTags).toHaveLength(tagNames.length)

    const newTagNames = ['Tag1', 'StartBet', 'Tag2']

    // capture or create tags again
    const appliedAgain = await services.tags.getOrCreateTags(owner.id, newTagNames)

    expect(appliedAgain.length).toBe(3)
  })
})
