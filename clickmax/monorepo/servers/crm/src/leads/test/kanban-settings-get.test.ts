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

describe('get kanban settings', () => {
  test('getFirstKanbanSettings', async () => {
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
        isMain: true,
      })
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('KanbanSettingsTags')
      .values([
        { kanbanSettingsId: settingId, tagId: tag1Id, position: 0 },
        { kanbanSettingsId: settingId, tagId: tag2Id, position: 1 },
      ])
      .executeTakeFirstOrThrow()

    const response = await services.leads.getMainKanbanSetting(owner.id)

    expect(response?.tags.length).toEqual(2)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
    expect(response?.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()
  })
  test('getById', async () => {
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

    expect(response?.tags.length).toEqual(2)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
    expect(response?.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()

    expect(response.id).toEqual(settingId)
    expect(response.ownerId).toEqual(owner.id)
    expect(response.name).toEqual('Teste')
    expect(response.isMain).toBeFalsy()
    for (const tag of response.tags) {
      expect([tag1Id, tag2Id]).toContain(tag.id)
      expect(tag.name.startsWith('Teste')).toBeTruthy()
    }
  })
  test('list kanban settings', async () => {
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

    for (let i = 0; i < 5; i++) {
      const settingId = randomUUID()

      await crmDb
        .insertInto('KanbanSettings')
        .values({
          id: settingId,
          ownerId: owner.id,
          name: 'Teste',
          isMain: i === 0,
        })
        .executeTakeFirstOrThrow()

      await crmDb
        .insertInto('KanbanSettingsTags')
        .values([
          { kanbanSettingsId: settingId, tagId: tag1Id, position: 0 },
          { kanbanSettingsId: settingId, tagId: tag2Id, position: 1 },
        ])
        .executeTakeFirstOrThrow()
    }
    const response = await services.leads.listKanbanSettings(owner.id)
    expect(response.length).toEqual(5)

    const mainKanbanSettings = response.filter((setting) => setting.isMain)
    const othersKanbanSettings = response.filter((setting) => !setting.isMain)

    expect(mainKanbanSettings.length).toEqual(1)
    expect(othersKanbanSettings.length).toEqual(4)

    for (const setting of response) {
      expect(setting.tags.length).toEqual(2)
      expect(setting.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
      expect(setting.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
      expect(setting.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
      expect(setting.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()
    }
  })
  test('should throw when not have kanban setting', async () => {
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

    await expect(services.leads.getMainKanbanSetting(owner.id)).rejects.toThrow()
  })
})
