import type { ApiKyselyDb } from '@clickmax/models/api'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { ProductService } from '../products/services.js'

export class CoproductionService {
  productService!: ProductService

  constructor(
    private db: ProductsKyselyDb,
    private apiDb: ApiKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
  ) {}

  async getCoproductions(offerId: string) {
    const coproductions = await this.db
      .selectFrom('Coproductions')
      .select(['Coproductions.email', 'Coproductions.commission'])
      .where('Coproductions.offerId', '=', offerId)
      .execute()

    return coproductions
  }

  async getCoproductionsByOwnerId(ownerId: string) {
    const coproductions = await this.db
      .selectFrom('Coproductions')
      .innerJoin('Offers', 'Offers.id', 'Coproductions.offerId')
      .select([
        'Coproductions.commission',
        'Offers.name',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.type',
      ])
      .where('Coproductions.ownerId', '=', ownerId)
      .execute()

    return coproductions
  }

  async syncManyCoproduction(
    coproductions: Array<{ commission: number; email: string }>,
    offerId: string,
  ) {
    if (!coproductions.length) {
      await this.db
        .deleteFrom('Coproductions')
        .where('Coproductions.offerId', '=', offerId)
        .execute()

      return []
    }

    const totalCommission = coproductions.reduce((acc, { commission }) => acc + commission, 0)

    if (totalCommission >= 100) {
      throw httpErrors.badRequest('Total commission must be less than 100')
    }

    const users = await this.apiDb
      .selectFrom('Users')
      .select(['Users.id', 'Users.email'])
      .where(
        'Users.email',
        'in',
        coproductions.map(({ email }) => email),
      )
      .execute()

    if (!users.length) {
      throw httpErrors.badRequest(`User not found: "${coproductions[0]!.email}"`)
    }

    const [sellers] = await Promise.all([
      this.paymentsDb
        .selectFrom('Sellers')
        .select(['Sellers.id'])
        .where(
          'Sellers.id',
          'in',
          users.map(({ id }) => id),
        )
        .execute(),
      this.db
        .deleteFrom('Coproductions')
        .where('Coproductions.offerId', '=', offerId)
        .where(
          'Coproductions.email',
          'not in',
          coproductions.map(({ email }) => email),
        )
        .execute(),
    ])

    const coproductionIds: Array<string> = []
    await this.db.transaction().execute(async (trx) => {
      for (const dto of coproductions) {
        const user = users.find(({ email }) => email === dto.email)

        if (!user) {
          throw httpErrors.badRequest(`User not found: "${dto.email}"`)
        }

        const seller = sellers.find(({ id }) => id === user.id)

        if (!seller) {
          throw httpErrors.badRequest(`User not found: "${dto.email}"`)
        }

        const userAlreadyExists = await trx
          .updateTable('Coproductions')
          .set({ commission: dto.commission })
          .where('Coproductions.email', '=', user.email)
          .where('Coproductions.offerId', '=', offerId)
          .returning(['id'])
          .executeTakeFirst()

        if (userAlreadyExists) {
          coproductionIds.push(userAlreadyExists.id)
        } else {
          const { id } = await trx
            .insertInto('Coproductions')
            .values({
              ...dto,
              offerId,
              ownerId: user.id,
              status: 'active',
            })
            .returning(['id'])
            .executeTakeFirstOrThrow()
          coproductionIds.push(id)
        }
      }
    })

    return coproductionIds
  }

  async updateCoproductionEmailByUserId(id: string, email: string) {
    await this.db
      .updateTable('Coproductions')
      .set({
        updatedAt: new Date(),
        email,
      })
      .where('ownerId', '=', id)
      .executeTakeFirstOrThrow()
  }
}
