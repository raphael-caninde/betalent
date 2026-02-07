import type { ProductsKyselyDb } from '@clickmax/models/products'

export class DashboardService {
  constructor(private productsDb: ProductsKyselyDb) {}

  async getDashboardFilters(ownerId: string) {
    const products = await this.productsDb
      .selectFrom('Products')
      .select(['Products.id', 'Products.name'])
      .where('ownerId', '=', ownerId)
      .execute()
    const status = [
      'all',
      'pending',
      'paid',
      'canceled',
      'refunded',
      'chargedBack',
      'dispute',
      'failed',
      'active',
    ]

    return {
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
      })),
      status: status.map((status) => ({
        id: status,
        name: status,
      })),
    }
  }
}
