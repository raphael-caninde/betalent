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

describe('kanban-settings-turn-into-main.test', () => {
  test('kanban-settings-turn-into-main.test', async () => {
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
      name: 'Teste2',
      color: 'CCCDDD',
      description: 'Teste2',
      tags: [tag1Id, tag2Id],
    }

    await services.leads.createKanbanSettings(
      {
        ...payload,
        isMain: true,
      },
      owner.id,
    )

    const kanbanSetting2 = await services.leads.createKanbanSettings(
      {
        ...payload,
        isMain: false,
      },
      owner.id,
    )

    const responseBeforeExecution = await services.leads.getKanbanSettingsById(
      kanbanSetting2.id,
      owner.id,
    )
    expect(responseBeforeExecution.isMain).toBeFalsy()

    await services.leads.turnKanbanSettingIntoMain(
      {
        id: kanbanSetting2.id,
      },
      owner.id,
    )

    const response = await services.leads.getKanbanSettingsById(kanbanSetting2.id, owner.id)
    expect(response.isMain).toBeTruthy()
  })
})
