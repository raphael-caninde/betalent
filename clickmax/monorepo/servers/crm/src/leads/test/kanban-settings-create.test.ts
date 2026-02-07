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

describe('create kanban settings', () => {
  test('create', async () => {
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

    const kanbanSetting = await services.leads.createKanbanSettings(
      {
        name: 'Teste',
        color: 'CCCDDD',
        description: 'Teste',
        tags: [tag1Id, tag2Id],
      },
      owner.id,
    )

    expect(kanbanSetting.id).toBeDefined()
    const response = await services.leads.getKanbanSettingsById(kanbanSetting.id, owner.id)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
    expect(response?.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()
  })

  test('should ensure that has only one main setting on multiple creates', async () => {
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

    const ownerId = randomUUID()

    const tag1Id = randomUUID()
    const tag2Id = randomUUID()
    const tag3Id = randomUUID()
    const tag4Id = randomUUID()

    await crmDb
      .insertInto('Tags')
      .values([
        { ownerId, name: 'Teste 11', id: tag1Id },
        { ownerId, name: 'Teste 22', id: tag2Id },
        { ownerId, name: 'Teste 33', id: tag3Id },
        { ownerId, name: 'Teste 44', id: tag4Id },
      ])
      .executeTakeFirstOrThrow()

    for (let i = 0; i < 3; i++) {
      await services.leads.createKanbanSettings(
        {
          name: 'Teste',
          color: 'CCCDDD',
          description: 'Teste',
          isMain: true,
          tags: [tag1Id, tag2Id],
        },
        ownerId,
      )
    }

    const response = await services.leads.listKanbanSettings(ownerId)
    expect(response.length).toEqual(3)
    expect(response.filter((setting) => setting.isMain).length).toEqual(1)
  })

  test('should not throw when try to create more than one settings', async () => {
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

    const kanbanSetting = await services.leads.createKanbanSettings(
      {
        name: 'Teste',
        color: 'CCCDDD',
        description: 'Teste',
        tags: [tag1Id, tag2Id],
      },
      owner.id,
    )

    expect(kanbanSetting.id).toBeDefined()
    const response = await services.leads.getKanbanSettingsById(kanbanSetting.id, owner.id)
    expect(response?.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
    expect(response?.tags.some((tag) => tag.id === tag3Id)).toBeFalsy()
    expect(response?.tags.some((tag) => tag.id === tag4Id)).toBeFalsy()

    await expect(
      services.leads.createKanbanSettings(
        {
          name: 'NEW SETTINGS',
          color: 'CCCDDD',
          description: 'NEW SETTINGS',
          tags: [tag3Id, tag4Id],
        },
        owner.id,
      ),
    ).resolves.toBeTruthy()
  })

  test('should check create response', async () => {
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

    const kanbanSetting = await services.leads.createKanbanSettings(
      {
        name: 'Teste',
        color: 'CCCDDD',
        description: 'Teste',
        tags: [tag1Id, tag2Id],
      },
      owner.id,
    )

    expect(kanbanSetting.id).toBeDefined()
    expect(kanbanSetting.name).toEqual('Teste')
    expect(kanbanSetting.color).toEqual('CCCDDD')
    expect(kanbanSetting.description).toEqual('Teste')
    expect(kanbanSetting.tags.length).toEqual(2)
    expect(kanbanSetting.tags.some((tag) => tag.id === tag1Id)).toBeTruthy()
    expect(kanbanSetting.tags.some((tag) => tag.id === tag2Id)).toBeTruthy()
  })
})
