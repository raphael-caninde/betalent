import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { EditorKyselyDb } from '@clickmax/models/editor'
import type { FastifyInstance } from 'fastify'
import { getBodyAndCss } from '../util/index.js'
import type { ListTemplatesSchema, UpdateTemplateSchema } from './routes.js'

export class BlockTemplateService {
  constructor(
    private editorDb: EditorKyselyDb,
    private queues: FastifyInstance['queues'],
    private s3: FastifyInstance['s3'],
  ) {}

  // TODO FILTER
  async listTemplates(dto: ListTemplatesSchema) {
    const { page, perPage } = dto

    const { limit, offset } = paginateToLimitOffset({ page, perPage })

    const [count, templates] = await Promise.all([
      await this.editorDb
        .selectFrom('BlockTemplates')
        .select((s) => s.fn.countAll<number>().as('count'))
        .where('BlockTemplates.isActive', '=', true)
        .executeTakeFirstOrThrow()
        .then((c) => Number(c.count)),

      await this.editorDb
        .selectFrom('BlockTemplates')
        .innerJoin('Contents', 'BlockTemplates.contentId', 'Contents.id')
        .select([
          'BlockTemplates.id',
          'BlockTemplates.name',
          'BlockTemplates.category',
          'BlockTemplates.thumbnail',
          'Contents.html as html',
          'Contents.css as css',
        ])
        .where('BlockTemplates.isActive', '=', true)
        .orderBy('BlockTemplates.updatedAt', 'desc')
        .limit(limit)
        .offset(offset)
        .execute(),
    ])

    return paginate(templates, count, perPage)
  }

  async updateTemplate(dto: UpdateTemplateSchema) {
    const { pageId, projectId, name, isActive, thumbnail, category } = dto

    return this.editorDb.transaction().execute(async (trx) => {
      let block = await trx
        .updateTable('BlockTemplates')
        .where('pageId', '=', pageId)
        .set({
          name,
          isActive,
          thumbnail,
          category,
        })
        .returningAll()
        .executeTakeFirst()

      // TODO tentei fazer um on conflit porem temos que criar
      // o content antes, caso nao exista block
      if (!block) {
        const { id: contentId } = await trx
          .insertInto('Contents')
          .returning('id')
          .values({ model: null })
          .executeTakeFirstOrThrow()

        block = await trx
          .insertInto('BlockTemplates')
          .returningAll()
          .values({
            pageId,
            name,
            isActive,
            thumbnail,
            category,
            contentId,
          })
          .executeTakeFirstOrThrow()
      }

      const [body, css] = await getBodyAndCss(pageId, projectId, this.queues, this.s3)

      const match = /<body[^>]*>(?<html>.*?)<\/body>/gims.exec(body)
      const html = match?.groups?.html ?? ''

      await trx
        .updateTable('Contents')
        .where('id', '=', block.contentId)
        .set({
          model: {
            html,
            css: `<style>${css}</style>`,
          },
        })
        .execute()

      return true
    })
  }
}
