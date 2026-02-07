import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'

export class AutocompleteService {
  constructor(private db: ClickmaxKyselyDb) {}

  async listProjects(ownerId: string) {
    const projects = await this.db
      .selectFrom('api.Projects')
      .select(['api.Projects.id', 'api.Projects.name', 'api.Projects.slug'])
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.active', '=', true)
      .execute()

    return projects.map((project) => ({
      id: project.id,
      name: project.name,
      slug: project.slug,
    }))
  }

  async listOffers(ownerId: string) {
    const offers = await this.db
      .selectFrom('products.Offers')
      .select(['products.Offers.id', 'products.Offers.name', 'products.Offers.status'])
      .where('products.Offers.ownerId', '=', ownerId)
      .execute()

    return offers.map((offer) => ({
      id: offer.id,
      name: offer.name,
      status: offer.status,
    }))
  }

  async listProducts(ownerId: string) {
    const products = await this.db
      .selectFrom('products.Products')
      .select(['products.Products.id', 'products.Products.name'])
      .where('products.Products.ownerId', '=', ownerId)
      .execute()

    return products.map((product) => ({
      id: product.id,
      name: product.name,
    }))
  }
}
