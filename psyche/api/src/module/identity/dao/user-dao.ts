import type { KyselyDb } from '@shared/database/plugin.js'
import { MissingParameter } from '@shared/http/error-handler.js'
import bcrypt from 'bcrypt'
import { TermsNotAccepted, UserNotFound, WrongPassword } from '../exceptions.js'
import type { CreateUserModel, UpdateUserModel, createUserByFileModel } from '../models.js'
import type { ChangePasswordUserModel } from '../models.js'

export class UserDao {
  constructor(private readonly db: KyselyDb) {}

  async getUserByEmail(email: string) {
    if (!email) {
      throw new MissingParameter('email')
    }

    return await this.db
      .selectFrom('identity.users')
      .selectAll()
      .where('email', '=', email)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async getUserById(id: string) {
    if (!id) {
      throw new MissingParameter('id')
    }

    return await this.db
      .selectFrom('identity.users')
      .selectAll()
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async createUser(body: CreateUserModel) {
    if (!body.email) {
      throw new MissingParameter('email')
    }
    if (!body.password) {
      throw new MissingParameter('password')
    }
    if (!body.firstName) {
      throw new MissingParameter('firstName')
    }
    if (!body.lastName) {
      throw new MissingParameter('lastName')
    }
    if (!body.termsAcceptance.privacyPolicy || !body.termsAcceptance.termsOfService) {
      throw new TermsNotAccepted()
    }

    const getAcceptanceDate = (field: 'privacyPolicy' | 'termsOfService' | 'marketingEmails') => {
      return body.termsAcceptance[field] ? new Date() : null
    }

    return this.db.transaction().execute(async (trx) => {
      const insertedUser = await trx
        .insertInto('identity.users')
        .values({
          firstName: body.firstName,
          lastName: body.lastName,
          email: body.email,
          password: await bcrypt.hash(body.password, 10),
          privacyPolicyAcceptedAt: getAcceptanceDate('privacyPolicy'),
          termsOfServiceAcceptedAt: getAcceptanceDate('termsOfService'),
          marketingEmailsAcceptedAt: getAcceptanceDate('marketingEmails'),
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      return { ...insertedUser }
    })
  }

  async updateUser(userId: string, body: UpdateUserModel) {
    return await this.db
      .updateTable('identity.users')
      .where('identity.users.id', '=', userId)
      .where('deletedAt', 'is', null)
      .set(body)
      .returning(['id', 'email', 'firstName', 'lastName', 'origin', 'phone'])
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async deleteUser(userId: string) {
    if (!userId) {
      throw new MissingParameter('userId')
    }
    return await this.db
      .updateTable('identity.users')
      .where('identity.users.id', '=', userId)
      .where('deletedAt', 'is', null)
      .set({ deletedAt: new Date() })
      .returning('id')
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async changePasswordUser(userId: string, body: ChangePasswordUserModel) {
    const user = await this.db
      .selectFrom('identity.users')
      .select(['id', 'password'])
      .where('identity.users.id', '=', userId)
      .where('deletedAt', 'is', null)
      .executeTakeFirst()

    if (!user) {
      throw new UserNotFound()
    }

    const isPasswordValid = await bcrypt.compare(body.oldPassword, user.password)

    if (!isPasswordValid) {
      throw new WrongPassword()
    }

    const hashedPassword = await bcrypt.hash(body.newPassword, 10)

    return await this.db
      .updateTable('identity.users')
      .where('identity.users.id', '=', userId)
      .where('deletedAt', 'is', null)
      .set({ password: hashedPassword })
      .returning(['id'])
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async setLogin(userId: string) {
    if (!userId) {
      throw new MissingParameter('userId')
    }

    return await this.db
      .updateTable('identity.users')
      .where('identity.users.id', '=', userId)
      .where('identity.users.deletedAt', 'is', null)
      .set({ lastLoginAt: new Date() })
      .returning('lastLoginAt')
      .executeTakeFirstOrThrow(() => new UserNotFound())
  }

  async createByFile(body: createUserByFileModel[]) {
    return await this.db.transaction().execute(async (trx) => {
      const org = await trx
        .insertInto('identity.organizations')
        .values({ name: 'Psyche Aerospace' })
        .onConflict((oc) =>
          oc.column('name').doUpdateSet((eb) => ({
            name: eb.ref('excluded.name'),
          })),
        )
        .returningAll()
        .executeTakeFirstOrThrow()

      const userPassword = await bcrypt.hash('Psyche123', 10)

      const users = body.map((row) => ({
        firstName: row.Nome.split(' ')[0] || row.Nome,
        lastName: row.Nome.split(' ').slice(1).join(' ') || row.Email.split('@')[0]!,
        email: row.Email,
        password: userPassword,
      }))

      const insertedUsers = await trx
        .insertInto('identity.users')
        .values(users)
        .returning(['id', 'email'])
        .execute()

      const orgUsers = insertedUsers.map((user) => ({
        userId: user.id,
        organizationId: org.id,
      }))

      await trx.insertInto('identity.organizationUsers').values(orgUsers).execute()

      return insertedUsers.map((user) => ({
        user: user.id,
        organization: org.id,
      }))
    })
  }
}
