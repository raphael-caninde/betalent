import { randomUUID } from 'node:crypto'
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

describe('set tags kanban settings', () => {
  test('set tags', async () => {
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

    const settingId = randomUUID()
    const tag1Id = randomUUID()
    const tag2Id = randomUUID()
    const tag3Id = randomUUID()
    const tag4Id = randomUUID()

    await crmDb
      .insertInto('Tags')
      .values([
        { ownerId: owner.id, name: 'Teste 11', id: tag1Id },
        { ownerId: owner.id, name: 'Teste 22', id: tag2Id },
        { ownerId: owner.id, name: 'Teste 33', id: tag3Id },
        { ownerId: owner.id, name: 'Teste 44', id: tag4Id },
      ])
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('KanbanSettings')
      .values({
        id: settingId,
        ownerId: owner.id,
        name: 'Teste',
      })
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('KanbanSettingsTags')
      .values([
        { kanbanSettingsId: settingId, tagId: tag1Id, position: 0 },
        { kanbanSettingsId: settingId, tagId: tag2Id, position: 1 },
      ])
      .executeTakeFirstOrThrow()

    const response = await services.leads.getKanbanSettingsById(settingId, owner.id)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
    expect(response?.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()

    const newTags = [tag2Id, tag1Id, tag3Id, tag4Id]
    await services.leads.setTagsOnKanbanSettings(
      {
        id: settingId,
        tags: newTags,
      },
      owner.id,
    )

    const updatedResponse = await services.leads.getKanbanSettingsById(settingId, owner.id)
    expect(updatedResponse?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(updatedResponse?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(updatedResponse?.tags.some((tag) => tag.id === tag3Id)).toBeTruthy()
    expect(updatedResponse?.tags.some((tag) => tag.id === tag4Id)).toBeTruthy()
  })

  test('ensure position of tags', async () => {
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

    const tag1Id = randomUUID()
    const tag2Id = randomUUID()
    const tag3Id = randomUUID()
    const tag4Id = randomUUID()

    await crmDb
      .insertInto('Tags')
      .values([
        { ownerId: owner.id, name: 'Teste 11', id: tag1Id },
        { ownerId: owner.id, name: 'Teste 22', id: tag2Id },
        { ownerId: owner.id, name: 'Teste 33', id: tag3Id },
        { ownerId: owner.id, name: 'Teste 44', id: tag4Id },
      ])
      .executeTakeFirstOrThrow()

    const orderOfTags = [tag4Id, tag1Id, tag3Id, tag2Id]

    const kanbanSetting = await services.leads.createKanbanSettings(
      {
        name: 'Teste',
        color: 'CCCDDD',
        description: 'Teste',
        tags: orderOfTags,
      },
      owner.id,
    )

    const response = await services.leads.getKanbanSettingsById(kanbanSetting.id, owner.id)

    for (let i = 0; i < orderOfTags.length; i++) {
      expect(response.tags?.[i]?.id).toBe(orderOfTags[i])
    }
  })

  test('should throw when invalidTag is provided', async () => {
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

    const settingId = randomUUID()
    const tag1Id = randomUUID()
    const tag2Id = randomUUID()

    await crmDb
      .insertInto('Tags')
      .values([
        { ownerId: owner.id, name: 'Teste 11', id: tag1Id },
        { ownerId: owner.id, name: 'Teste 22', id: tag2Id },
      ])
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('KanbanSettings')
      .values({
        id: settingId,
        ownerId: owner.id,
        name: 'Teste',
      })
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('KanbanSettingsTags')
      .values([
        { kanbanSettingsId: settingId, tagId: tag1Id, position: 0 },
        { kanbanSettingsId: settingId, tagId: tag2Id, position: 1 },
      ])
      .executeTakeFirstOrThrow()

    const response = await services.leads.getKanbanSettingsById(settingId, owner.id)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()

    const newTags = [randomUUID()]
    await expect(
      services.leads.setTagsOnKanbanSettings({ id: settingId, tags: newTags }, owner.id),
    ).rejects.toThrow()
  })
})
