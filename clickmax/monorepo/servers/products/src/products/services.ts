import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { StorageS3 } from '@clickmax/storage'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type { ProductsDispatcher } from '../events/index.js'
import type { OfferService } from '../offers/services.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import type { CreateProduct, GetAllProductsResponse, UpdateProduct } from './models.js'

interface DefaultParams {
  id: string
  ownerId: string
}

export class ProductService {
  constructor(
    private db: ProductsKyselyDb,
    private offer: OfferService,
    private s3: StorageS3,
    private dispatcher = definedInProd<ProductsDispatcher>('dispatcher'),
  ) {}

  async getProducts({ ownerId, projectId }: { ownerId: string; projectId: string | null }) {
    const products = await this.db
      .selectFrom('Products')
      .innerJoin('Offers', 'Products.id', 'Offers.productId')
      .select(({ eb }) => [
        'Products.id',
        'Products.name',
        'Products.type as productType',
        'Offers.id as offerId',
        'Offers.name as offerName',
        'Offers.isMain',
        'Offers.hash',
        'Offers.externalUrl',
        'Offers.currency',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.type as offerType',
        'Offers.createdAt',
        'Offers.description',
        'Offers.status',
        'Offers.isRecurrent',
        'Offers.paymentMethods',
        'Offers.requiredAddress',
        'Offers.membershipData',
        'Offers.supportEmail',
        jsonArrayFrom(
          eb
            .selectFrom('OfferDeliverables')
            .innerJoin('Deliverables', 'Deliverables.id', 'OfferDeliverables.deliverablesId')
            .select([
              'Deliverables.id',
              'Deliverables.category',
              'Deliverables.url',
              'Deliverables.title',
              'Deliverables.description',
              'Deliverables.type',
              'Deliverables.size',
              'Deliverables.links',
              'Deliverables.event',
              'Deliverables.email',
              'Deliverables.membership',
              'Deliverables.createdAt',
            ])
            .whereRef('OfferDeliverables.offerId', '=', eb.ref('Offers.id')),
        ).as('deliverables'),
      ])
      .where('Products.ownerId', '=', ownerId)
      .$if(!!projectId, (query) => query.where('Products.projectId', '=', projectId))
      .where('Products.deletedAt', 'is', null)
      .where('Offers.deletedAt', 'is', null)
      .orderBy('Products.createdAt', 'asc')
      .orderBy('Offers.createdAt', 'asc')
      .execute()

    return products.reduce((acc: GetAllProductsResponse, product) => {
      const currentProduct = acc.find(({ id }) => id === product.id)
      const offer = {
        id: product.offerId,
        name: product.offerName,
        isMain: product.isMain,
        hash: product.hash,
        currency: product.currency,
        originalPrice: product.originalPrice,
        newPrice: product.newPrice,
        type: product.offerType,
        description: product.description,
        createdAt: product.createdAt,
        status: product.status,
        incompleteReason: this.offer.incompleteReason({
          type: product.offerType,
          description: product.description,
          supportEmail: product.supportEmail,
          externalUrl: product.externalUrl,
          deliverables: product.deliverables,
        }),
        externalUrl: product.externalUrl,
        isRecurrent: product.isRecurrent,
        requiredAddress: product.requiredAddress,
        recurrentInterval: product.isRecurrent
          ? product.paymentMethods?.recurrence?.interval
          : undefined,
        thumbnail: this.s3.projects.getUrl([ownerId, 'offers', product.offerId, 'thumbnail']),
        internalUrl: !product.externalUrl
          ? `${Env.VITE_PAYMENTS_BASE_URL}/${product.hash}`
          : undefined,
      }

      if (currentProduct) {
        currentProduct.offers.push(offer)
      } else {
        acc.push({
          id: product.id,
          name: product.name,
          productType: product.productType,
          offers: [offer],
        })
      }

      return acc
    }, [])
  }

  async createProduct(dto: CreateProduct & { ownerId: string }) {
    const product = await this.db
      .insertInto('Products')
      .values({
        ownerId: dto.ownerId,
        projectId: dto.projectId,
        name: dto.name,
        type: dto.productType || 'internal',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const offer = await this.offer.createOffer({
      ownerId: dto.ownerId,
      productId: product.id,
      isMain: true,
      name: dto.name,
      currency: dto.currency,
      originalPrice: dto.originalPrice,
      externalUrl: dto.externalUrl,
      newPrice: dto.newPrice,
      type: dto.type || 'other',
      description: dto.description,
      language: dto.language || 'pt',
      country: dto.country || 'BR',
      limitToRefund: dto.limitToRefund || 7,

      paymentConfig: dto.paymentConfig,
      showTimer: false,
    })

    return { product, offer }
  }

  async updateProduct(dto: UpdateProduct & { ownerId: string; name?: string }) {
    const product = await this.db
      .updateTable('Products')
      .set({ type: dto.productType })
      .$if(!!dto.name, (d) => d.set({ name: dto.name! }))
      .where('id', '=', dto.id)
      .where('ownerId', '=', dto.ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .execute()

    if (!product?.length) {
      return []
    }

    void this.dispatcher?.dispatch('product.updated.v1', {
      id: dto.id,
      name: dto.name || product[0]?.name,
    })

    return product
  }

  async getProduct({ id, ownerId }: DefaultParams) {
    const product = await this.db
      .selectFrom('Products')
      .select(['id', 'name', 'type as productType'])
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const offers = await this.offer.getOffers({ ownerId, productId: id })

    return { ...product, offers }
  }

  async deleteProduct({ id, ownerId }: DefaultParams) {
    const product = await this.db
      .updateTable('Products')
      .set({
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    await this.dispatcher?.dispatch('product.deleted.v1', {
      id,
    })

    return product
  }

  async deleteMultipleProducts({ ownerId, productIds }: { ownerId: string; productIds: string[] }) {
    const products = await this.db
      .updateTable('Products')
      .set({
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
      .where('id', 'in', productIds)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returning('id')
      .execute()

    if (!products?.length) {
      return []
    }

    for (const { id } of products) {
      void this.dispatcher?.dispatch('product.deleted.v1', {
        id,
      })
    }

    return products
  }

  async getInternalProducts() {
    const products = await this.db
      .selectFrom('Products')
      .select(['Products.id', 'Products.name'])
      .where('Products.ownerId', '=', Env.CLICKMAX_OWNER_ID)
      .where('Products.projectId', '=', Env.CLICKMAX_PRODUCTS_PROJECT)
      .where('Products.deletedAt', 'is', null)
      .execute()

    return products
  }

  async getInternalProduct(id: string) {
    const product = await this.db
      .selectFrom('Products')
      .select(['Products.id', 'Products.name'])
      .where('Products.ownerId', '=', Env.CLICKMAX_OWNER_ID)
      .where('Products.projectId', '=', Env.CLICKMAX_PRODUCTS_PROJECT)
      .where('Products.deletedAt', 'is', null)
      .where('Products.id', '=', id)
      .executeTakeFirstOrThrow()

    return product
  }
}
