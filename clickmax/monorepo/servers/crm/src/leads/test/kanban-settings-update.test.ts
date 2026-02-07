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

describe('update kanban settings', () => {
  test('update', async () => {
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

    await crmDb
      .insertInto('Tags')
      .values([
        { ownerId: owner.id, name: 'Teste 11', id: tag1Id },
        { ownerId: owner.id, name: 'Teste 22', id: tag2Id },
      ])
      .executeTakeFirstOrThrow()

    const payload = {
      name: 'Teste',
      color: 'CCCDDD',
      description: 'Teste',
      tags: [tag1Id, tag2Id],
    }

    const kanbanSetting = await services.leads.createKanbanSettings(payload, owner.id)

    await services.leads.updateKanbanSettings(
      {
        id: kanbanSetting.id,
        name: 'new name',
        color: 'AAAAAA',
        description: 'new description',
      },
      owner.id,
    )

    const response = await services.leads.getKanbanSettingsById(kanbanSetting.id, owner.id)

    expect(response.name).toEqual('new name')
    expect(response.color).toEqual('AAAAAA')
    expect(response.description).toEqual('new description')
  })
})
