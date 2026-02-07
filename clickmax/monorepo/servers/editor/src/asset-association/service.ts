import type { EditorKyselyDb } from '@clickmax/models/editor'
import { httpErrors } from '@fastify/sensible'
import type { CreateAssociationSchema, DeleteAssociationSchema } from './models.js'

export class AssetAssociationService {
  constructor(private editorDb: EditorKyselyDb) {}

  async createAssociation(dto: CreateAssociationSchema, ownerId: string) {
    return await this.editorDb
      .insertInto('AssetsAssociations')
      .returningAll()
      .values({
        assetId: dto.assetId,
        userId: ownerId,
        projectId: 'projectId' in dto ? dto.projectId : null,
        productId: 'productId' in dto ? dto.productId : null,
        affiliateId: 'affiliateId' in dto ? dto.affiliateId : null,
      })
      .executeTakeFirstOrThrow()
  }

  async removeAssociation(
    assetId: string,
    { projectId, productId, affiliateId }: DeleteAssociationSchema,
    ownerId: string,
  ) {
    if (!projectId && !productId && !affiliateId) {
      throw httpErrors.badRequest('At least one association must be provided')
    }

    await this.editorDb
      .updateTable('AssetsAssociations')
      .where('userId', '=', ownerId)
      .where('assetId', '=', assetId)
      .where('deletedAt', 'is', null)
      .$if(!!projectId, (eb) => eb.where('projectId', '=', projectId!))
      .$if(!!productId, (eb) => eb.where('productId', '=', productId!))
      .$if(!!affiliateId, (eb) => eb.where('affiliateId', '=', affiliateId!))
      .set({
        deletedAt: new Date(),
      })
      .executeTakeFirstOrThrow()

    return true
  }
}
