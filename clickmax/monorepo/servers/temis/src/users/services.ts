import type { ClickmaxDb, ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { StorageS3 } from '@clickmax/storage'
import type { Static } from '@sinclair/typebox'
import type { Kysely } from 'kysely'
import { definedInProd } from '../util/assert.js'
import type { AddressParamsSchema, UpdateUsersSchema } from './models.js'

export class UsersService {
  constructor(
    private readonly db: ClickmaxKyselyDb,
    private s3 = definedInProd<StorageS3>('s3'),
  ) {}

  async updateUser(userId: string, data: Static<typeof UpdateUsersSchema>) {
    const nameParts = data.name.split(' ')
    const firstName = nameParts[0]
    const lastName = nameParts.slice(1).join(' ')

    return await this.db.transaction().execute(async (trx) => {
      const [user] = await Promise.all([
        trx
          .updateTable('api.Users')
          .set({
            firstName,
            lastName,
            phone: data.phone,
            kyc: data.kyc,
            configs: data.configs,
          })
          .where('id', '=', userId)
          .returningAll()
          .executeTakeFirstOrThrow(),
        this.createOrUpdateUserInfo(
          userId,
          {
            birthDate: data.birthDate,
            cpf: data.cpf,
          },
          trx,
        ),
        this.createOrUpdateUserAddress(
          userId,
          {
            city: data.city || null,
            state: data.state || null,
            country: data.country || null,
            zipCode: data.zipCode || null,
            street: data.street || null,
            number: data.number || null,
            neighborhood: data.neighborhood || null,
            complement: data.complement || null,
          },
          trx,
        ),
      ])

      return user
    })
  }

  async createOrUpdateUserInfo(
    ownerId: string,
    { birthDate, cpf }: Pick<UpdateUsersSchema, 'birthDate' | 'cpf'>,
    trx: Kysely<ClickmaxDb> = this.db,
  ) {
    const userInfo = await trx
      .selectFrom('api.UserInfos')
      .select('id')
      .where('ownerId', '=', ownerId)
      .executeTakeFirst()

    if (!userInfo) {
      await trx
        .insertInto('api.UserInfos')
        .values({
          ownerId,
          birthDate,
          cpf,
        })
        .execute()

      // Só define o cpf se ele não foi definido anteriormente
    } else if (birthDate || cpf) {
      await trx
        .updateTable('api.UserInfos')
        .$if(!!birthDate, (eb) => eb.set('birthDate', birthDate!))
        .$if(!!cpf, (eb) => eb.set('cpf', (eb) => eb.fn.coalesce('cpf', eb.val(cpf))))
        .set('updatedAt', new Date())
        .where('ownerId', '=', ownerId)
        .execute()
    }
  }

  async createOrUpdateUserAddress(
    userId: string,
    address: AddressParamsSchema,
    trx: Kysely<ClickmaxDb> = this.db,
  ) {
    const userAddress = await trx
      .selectFrom('api.Addresses')
      .where('userId', '=', userId)
      .selectAll()
      .executeTakeFirst()

    if (userAddress) {
      const data = {
        city: address.city ?? userAddress.city,
        state: address.state ?? userAddress.state,
        country: address.country ?? userAddress.country,
        zipCode: address.zipCode ?? userAddress.zipCode,
        street: address.street ?? userAddress.street,
        number: address.number ?? userAddress.number,
        neighborhood: address.neighborhood ?? userAddress.neighborhood,
        complement: address.complement ?? userAddress.complement,
      }

      return await trx
        .updateTable('api.Addresses')
        .set(data)
        .where('id', '=', userAddress.id)
        .returning('id')
        .executeTakeFirstOrThrow()
    }

    return await trx
      .insertInto('api.Addresses')
      .values({
        city: address.city,
        state: address.state,
        country: address.country,
        zipCode: address.zipCode,
        street: address.street,
        number: address.number,
        neighborhood: address.neighborhood,
        complement: address.complement,
        userId,
      })
      .returning('id')
      .executeTakeFirstOrThrow()
  }

  async updateUserImage(userId: string, mimetype: string) {
    const filename = userId

    const [signedUrl, finalUrl] = await Promise.all([
      this.s3?.avatars.getSignedUploadUrl([filename], mimetype),
      this.s3?.avatars.getUrl([filename]),
    ])

    // Invalidar imagens existentes depois
    await this.s3?.avatars.invalidateFiles([filename])

    await this.db
      .updateTable('api.Users')
      .set({ imageUrl: finalUrl || null })
      .where('id', '=', userId)
      .execute()

    return {
      signedUrl,
      finalUrl,
      filename,
    }
  }

  async removeUserImage(userId: string) {
    await Promise.all([
      this.s3?.avatars.delete([userId]),
      this.db
        .updateTable('api.Users')
        .set({ imageUrl: null })
        .where('id', '=', userId)
        .executeTakeFirstOrThrow(),
    ])

    return true
  }
}
