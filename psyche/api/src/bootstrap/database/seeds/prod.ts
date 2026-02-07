import { db } from '@shared/database/kysely.js'

await db.transaction().execute(async (trx) => {
  try {
    // biome-ignore lint/suspicious/noConsole:
    console.log('Prod Seeding database')
    await trx
      .insertInto('identity.permissions')
      .values([
        { action: 'read', subject: 'user' },
        { action: 'create', subject: 'user' },
        { action: 'update', subject: 'user' },
        { action: 'delete', subject: 'user' },
        { action: 'read', subject: 'permission' },
        { action: 'create', subject: 'permission' },
        { action: 'update', subject: 'permission' },
        { action: 'delete', subject: 'permission' },
        { action: 'create', subject: 'organization' },
        { action: 'read', subject: 'organization' },
        { action: 'delete', subject: 'organization' },
        { action: 'update', subject: 'organization' },
      ])
      .execute()

    await trx
      .insertInto('identity.groups')
      .values([
        { name: 'Admin' },
        { name: 'Gestor' },
        { name: 'Operador' },
        { name: 'Visualizador' },
      ])
      .execute()

    const permissions = await trx
      .selectFrom('identity.permissions')
      .select(['id', 'action', 'subject'])
      .execute()

    const groups = await trx.selectFrom('identity.groups').select(['id', 'name']).execute()

    const visualizerId = groups.find((g) => g.name === 'Visualizador')?.id

    for (const group of groups.filter((g) => ['Admin', 'Gestor', 'Operador'].includes(g.name))) {
      for (const permission of permissions) {
        await trx
          .insertInto('identity.permissionGroups')
          .values({
            permissionId: permission.id,
            groupId: group.id,
          })
          .execute()
      }
    }

    if (visualizerId) {
      for (const permission of permissions.filter((p) => p.action === 'read')) {
        await trx
          .insertInto('identity.permissionGroups')
          .values({
            permissionId: permission.id,
            groupId: visualizerId,
          })
          .execute()
      }
    }

    await trx
      .insertInto('farm.crops')
      .values([
        { key: 'soybean' },
        { key: 'sugarcane' },
        { key: 'corn' },
        { key: 'coffee' },
        { key: 'cotton' },
        { key: 'orange' },
        { key: 'cassava' },
        { key: 'rice' },
        { key: 'banana' },
        { key: 'tomato' },
        { key: 'others' },
      ])
      .execute()
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole:
    console.error('Erro ao executar seed:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
    throw error
  }
})
