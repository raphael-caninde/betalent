import { db } from '@shared/database/kysely.js'
import bcrypt from 'bcrypt'

await db.transaction().execute(async (trx) => {
  try {
    // biome-ignore lint/suspicious/noConsole:
    console.log('Seeding database')

    const organization = await trx
      .insertInto('identity.organizations')
      .values({ name: 'Test Organization' })
      .returning('id')
      .executeTakeFirstOrThrow()

    const user = await trx
      .insertInto('identity.users')
      .values({
        firstName: 'Test',
        lastName: 'User',
        email: 'user@psyche.localhost',
        password: await bcrypt.hash('123456aB!', 10),
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const organizationUser = await trx
      .insertInto('identity.organizationUsers')
      .values({ organizationId: organization.id, userId: user.id })
      .returning('id')
      .executeTakeFirstOrThrow()

    const permissions = await trx.selectFrom('identity.permissions').select('id').execute()

    await trx
      .insertInto('identity.organizationUserPermissions')
      .values(
        permissions.map((permission) => ({
          permissionId: permission.id,
          organizationUserId: organizationUser.id,
        })),
      )
      .execute()

    // biome-ignore lint/suspicious/noConsole:
    console.log('Database seeded')
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole:
    console.error('Erro ao executar seed:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
    throw error
  }
})
