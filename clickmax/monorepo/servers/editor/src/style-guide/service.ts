import type { EditorKyselyDb } from '@clickmax/models/editor'
import type { FastifyInstance } from 'fastify'
import type { UpsertStyleGuideSchema } from './routes.js'

export class StyleGuideService {
  constructor(
    private editorDb: EditorKyselyDb,
    private s3: FastifyInstance['s3'],
  ) {}

  async listStyleGuides(ownerId: string) {
    const styleGuides = await this.editorDb
      .selectFrom('StyleGuides')
      .selectAll()
      .where('userId', '=', ownerId)
      .orderBy('createdAt', 'desc')
      .execute()

    const allPages = await this.editorDb
      .selectFrom('Pages')
      .select(['id', 'styleGuideId'])
      .where('userId', '=', ownerId)
      .where('styleGuideId', 'is not', null)
      .execute()

    return styleGuides.map((styleGuide) => ({
      ...styleGuide,
      pages: allPages.filter((page) => page.styleGuideId === styleGuide.id).map(({ id }) => id),
    }))
  }

  async getStyleGuideById(styleId: string, ownerId: string) {
    return await this.editorDb
      .selectFrom('StyleGuides')
      .selectAll()
      .where('id', '=', styleId)
      .where('userId', '=', ownerId)
      .executeTakeFirstOrThrow()
  }

  async createStyleGuide({ configs, css, name }: UpsertStyleGuideSchema, ownerId: string) {
    return await this.editorDb.transaction().execute(async (trx) => {
      const styleGuide = await trx
        .insertInto('StyleGuides')
        .returningAll()
        .values({
          userId: ownerId,
          configs,
          cssPath: '',
          name,
        })
        .executeTakeFirstOrThrow()

      const filename = [ownerId, 'style-guides', `${styleGuide.id}.css`]

      await this.s3.projects.upload(filename, css, {
        ContentType: 'text/css',
      })

      const path = this.s3.projects.getUrl(filename)

      await trx
        .updateTable('StyleGuides')
        .where('id', '=', styleGuide.id)
        .set({ cssPath: path })
        .execute()

      return { id: styleGuide.id }
    })
  }

  async updateStyleGuide(
    { configs, css, name }: UpsertStyleGuideSchema,
    styleId: string,
    ownerId: string,
  ) {
    const filename = [ownerId, 'style-guides', `${styleId}.css`]

    await this.s3.projects.upload(filename, css, {
      ContentType: 'text/css',
    })
    const path = this.s3.projects.getUrl(filename)

    await this.editorDb
      .updateTable('StyleGuides')
      .where('id', '=', styleId)
      .where('userId', '=', ownerId)
      .set({
        configs,
        cssPath: path,
        name,
      })
      .execute()

    return true
  }

  async deleteStyleGuide(styleId: string, ownerId: string) {
    await this.editorDb.transaction().execute(async (trx) => {
      const styleGuide = await trx
        .deleteFrom('StyleGuides')
        .where('id', '=', styleId)
        .where('userId', '=', ownerId)
        .returning('cssPath')
        .executeTakeFirstOrThrow()

      await this.s3.projects.delete([styleGuide.cssPath])
    })

    return true
  }
}
