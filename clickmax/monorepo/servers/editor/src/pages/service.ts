import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { Contents, EditorKyselyDb } from '@clickmax/models/editor'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { createPaymentsApi } from '@clickmax/payments-sdk'
import type { FastifyRedis } from '@fastify/redis'
import { httpErrors } from '@fastify/sensible'
import Axios from 'axios'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import { sql } from 'kysely'
import { t } from 'try'
import { Env } from '../util/environment.js'
import { getBodyAndCss } from '../util/index.js'
import type { AutoSaveUpdateSchema, ModelCssHtmlSchema } from './models.js'

const ONE_HOUR = 60 * 60 * 1
export class PageService {
  private readonly paymentsApi: ReturnType<typeof createPaymentsApi>

  private pagePublishConfig = {
    removeOnComplete: 500,
  }

  private async syncPagePreview(pageId: string, body: string, css: string) {
    await Promise.all([
      this.redis.set(`{clickmax-site}:v2:${pageId}:preview:body`, body, 'EX', ONE_HOUR),
      this.redis.set(`{clickmax-site}:v2:${pageId}:preview:css`, css, 'EX', ONE_HOUR),
    ])
  }

  constructor(
    private readonly editorDb: EditorKyselyDb,
    private readonly paymentsDb: PaymentsKyselyDb,
    private readonly productsDb: ProductsKyselyDb,
    private readonly affiliatesDb: AffiliatesKyselyDb,
    private readonly s3: FastifyInstance['s3'],
    private readonly queues: FastifyInstance['queues'],
    private readonly redis: FastifyRedis,
  ) {
    this.paymentsApi = createPaymentsApi(
      Axios.create({
        baseURL: Env.CLICKMAX_PAYMENTS_API_BASE_URL,
        validateStatus(s) {
          return s === 200
        },
      }),
    )
  }

  // TODO IMPROVE PAGINATION
  async listPages(ownerId: string) {
    return await this.editorDb
      .selectFrom('Pages')
      .where('userId', '=', ownerId)
      .selectAll()
      .execute()
  }

  async getOrCreatePage(pageId: string, ownerId: string, isTemplate: boolean) {
    const pageWithContent = await this.editorDb
      .selectFrom('Pages')
      .selectAll('Pages')
      .innerJoin('Contents', 'Pages.contentId', 'Contents.id')
      .select([sql<Contents>`row_to_json("Contents")`.as('content')])
      .where('Pages.id', '=', pageId)
      .where('Pages.userId', '=', ownerId)
      .executeTakeFirst()

    if (pageWithContent) {
      return pageWithContent
    }

    return await this.editorDb.transaction().execute(async (trx) => {
      const content = await trx
        .insertInto('Contents')
        .returningAll()
        .values({
          model: null,
        })
        .executeTakeFirstOrThrow()

      const page = await trx
        .insertInto('Pages')
        .returningAll()
        .values({
          id: pageId,
          userId: ownerId,
          contentId: content.id,
          isTemplate,
        })
        .executeTakeFirstOrThrow()

      return {
        ...page,
        content,
      }
    })
  }

  async upsertPage(
    pageId: string,
    styleGuideId: string,
    ownerId: string,
    isTemplate: boolean,
    cookie: string,
    log: FastifyBaseLogger | null,
  ) {
    let page = await this.editorDb
      .selectFrom('Pages')
      .selectAll()
      .where('id', '=', pageId)
      .where('userId', '=', ownerId)
      .executeTakeFirst()

    if (!page) {
      const content = await this.editorDb
        .insertInto('Contents')
        .returningAll()
        .values({
          model: null,
        })
        .executeTakeFirstOrThrow()

      page = await this.editorDb
        .insertInto('Pages')
        .returningAll()
        .values({
          id: pageId,
          userId: ownerId,
          contentId: content.id,
          styleGuideId,
          isTemplate,
        })
        .executeTakeFirstOrThrow()
    }

    //  Atualiza a página
    await this.editorDb
      .updateTable('Pages')
      .returningAll()
      .where('id', '=', pageId)
      .where('userId', '=', ownerId)
      .set({
        styleGuideId,
        isTemplate,
      })
      .executeTakeFirstOrThrow()

    // cria a URL do CSS no S3
    const cssUrl = this.s3.projects.getUrl([ownerId, 'style-guides', `${styleGuideId}.css`])

    // Chamada HTTP para atualizar a página
    const [ok, err, _] = await t(
      fetch(`${Env.CLICKMAX_PLATFORM_API_BASE_URL}/pages/${encodeURIComponent(pageId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookie!,
        },
        body: JSON.stringify({ sectionCss: `<link rel="stylesheet" href="${cssUrl}">` }),
      }),
    )

    if (!ok) {
      log?.error(err, 'Error updating page')
      return false
    }

    return true
  }

  async deletePage(pageId: string, ownerId: string) {
    await this.editorDb
      .deleteFrom('Pages')
      .where('id', '=', pageId)
      .where('userId', '=', ownerId)
      .executeTakeFirstOrThrow()
    return true
  }

  // =================================

  async publish(
    pageId: string,
    { html, css, model }: ModelCssHtmlSchema,
    ownerId: string,
    isTemplate: boolean,
    log: FastifyBaseLogger | null,
  ) {
    return this.editorDb.transaction().execute(async (trx) => {
      const page = await trx
        .selectFrom('Pages')
        .select('contentId')
        .where('id', '=', pageId)
        .where('userId', '=', ownerId)
        .executeTakeFirst()

      if (page) {
        await trx
          .updateTable('Contents')
          .where('id', '=', page.contentId)
          .set('model', model)
          .execute()
      } else {
        const content = await trx
          .insertInto('Contents')
          .returning('id')
          .values({ model })
          .executeTakeFirstOrThrow()

        await trx
          .insertInto('Pages')
          .values({
            id: pageId,
            userId: ownerId,
            isTemplate,
            contentId: content.id,
          })
          .execute()
      }

      await this.queues.page.add(
        'publishV2',
        {
          pageId,
          body: html,
          css,
        },
        this.pagePublishConfig,
      )

      await this.syncPagePreview(pageId, html, css)

      if (isTemplate) {
        const body = /<body[^>]*>(?<html>.*?)<\/body>/gims.exec(html)?.groups?.html

        if (body) {
          const block = await trx
            .selectFrom('BlockTemplates')
            .select('contentId')
            .where('pageId', '=', pageId)
            .executeTakeFirst()

          if (block) {
            await trx
              .updateTable('Contents')
              .where('id', '=', block.contentId)
              .returningAll()
              .set({ html: body, css: `<style style > ${css} </style>` })
              .executeTakeFirstOrThrow()
          }
        } else {
          log?.error({ pageId, ownerId }, 'No body found in template HTML')
        }
      }

      return true
    })
  }

  // Defina um helper que, dado affiliateId, ownerId e cookie
  // retorna o contexto de autenticação correto
  private buildAuthContext(ownerId: string, affiliateId?: string, cookieHeader?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Se vier via afiliado, usamos a credencial interna
    if (affiliateId) {
      headers[Env.CLICKMAX_INTERNAL_HEADER] = Env.CLICKMAX_INTERNAL_SECRET
      headers[Env.CLICKMAX_INTERNAL_HEADER_OID] = affiliateId

      return {
        user: { id: affiliateId, template: false },
        headers,
      }
    }

    if (!cookieHeader) {
      throw httpErrors.badRequest('Cookie header is required')
    }

    headers.Cookie = cookieHeader

    return {
      user: { id: ownerId, template: true },
      headers,
    }
  }

  private async patchPaymentLinks(opts: {
    pageId: string
    body: string
    model: unknown
    templateNode?: { offer?: { id: string; hash?: string }; pageId?: string }
    affiliateId?: string
  }) {
    let { body: html, model } = opts
    const { templateNode, affiliateId, pageId } = opts

    const hasOffer = Boolean(templateNode?.offer)
    const offerId = templateNode?.offer?.id
    let hash = templateNode?.offer?.hash
    let hashWithParam = hash

    // Se há oferta mas não há hash, busca no banco
    if (hasOffer && !hash && offerId) {
      // hash da oferta
      const offerRow = await this.productsDb
        .selectFrom('Offers')
        .select('hash')
        .where('id', '=', offerId)
        .executeTakeFirst()
      const offerHash = offerRow?.hash

      // hash da afiliação
      let affiliateHash: string | undefined
      if (affiliateId) {
        const affRow = await this.affiliatesDb
          .selectFrom('Affiliations')
          .select('hash')
          .where('affiliateId', '=', affiliateId)
          .where('offerId', '=', offerId)
          .executeTakeFirst()
        affiliateHash = affRow?.hash
      }

      hash = offerHash
      hashWithParam = offerHash
        ? affiliateHash
          ? `${offerHash}?a=${affiliateHash}`
          : offerHash
        : undefined
    }

    const paymentsUrl = Env.VITE_PAYMENTS_BASE_URL

    // Regex e replacement base
    const paymentUrlRegex =
      /https:\/\/payments\.clickmax\.(localhost|dev|io)\/custom\/[0-9a-fA-F-_]+\/[0-9a-zA-Z-_]+/g
    const baseTarget = hasOffer
      ? `${paymentsUrl}/custom/${templateNode?.pageId || pageId}/${hashWithParam}`
      : `${paymentsUrl}/custom/${pageId}`

    // Atualiza HTML
    if (html.includes(paymentsUrl)) {
      html = html
        .replace(paymentUrlRegex, baseTarget)
        .replace(/offerid="[0-9a-fA-F-]+"/gi, `offerid="${hasOffer ? offerId : ''}"`)
        .replace(/hash="[0-9a-zA-Z-_]+"/gi, `hash="${hasOffer ? hash : ''}"`)
    }

    // Atualiza model JSON
    let modelStr = JSON.stringify(model)
    if (modelStr.includes(paymentsUrl)) {
      modelStr = modelStr
        .replace(paymentUrlRegex, baseTarget)
        .replace(/"offerid":"[0-9a-fA-F-]+"/gi, `"offerid":"${hasOffer ? offerId : ''}"`)
        .replace(/"hash":"[0-9a-zA-Z-_]+"/gi, `"hash":"${hasOffer ? hash : ''}"`)
      model = JSON.parse(modelStr)
    }

    return { body: html, model }
  }

  private async replicateCheckoutConfig(
    templateId: string,
    pageId: string,
    isOriginalOwner: boolean,
    headers: Record<string, string>,
    affiliateId?: string,
  ) {
    const checkoutConfig = await this.paymentsDb
      .selectFrom('CustomCheckouts')
      .select(['configs'])
      .where('pageId', '=', templateId)
      .executeTakeFirst()

    if (!checkoutConfig) {
      return
    }

    checkoutConfig.configs.opt.pageId = pageId
    checkoutConfig.configs.orderBump.ids = isOriginalOwner
      ? checkoutConfig.configs.orderBump.ids
      : []

    if (affiliateId) {
      await this.paymentsApi.setCustomCheckoutInternal(
        {
          ...checkoutConfig,
          pageId,
          affiliateId,
        },
        {
          headers,
        },
      )
    } else {
      await this.paymentsApi.setCustomCheckout(
        {
          ...checkoutConfig,
          pageId,
        },
        {
          headers,
        },
      )
    }
  }

  async duplicate(
    pageId: string,
    {
      templateId,
      affiliateId,

      templateProjectId,
      isOriginalOwner = false,
      templateNode,
    }: {
      templateId: string
      affiliateId?: string

      templateProjectId: string
      templateNode?: any
      isOriginalOwner?: boolean
    },
    ownerId: string,
    cookieHeader?: string,
  ) {
    const { headers, user } = this.buildAuthContext(ownerId, affiliateId, cookieHeader)

    // recupera o template
    const template = await this.editorDb
      .selectFrom('Pages')
      .selectAll()
      .innerJoin('Contents', 'Pages.contentId', 'Contents.id')
      .select([sql<Contents>`row_to_json("Contents")`.as('content')])
      .where('Pages.id', '=', templateId)
      .executeTakeFirstOrThrow()

    let page = await this.editorDb
      .selectFrom('Pages')
      .selectAll()
      .where('id', '=', pageId)
      .where('userId', '=', user.id)
      .executeTakeFirst()

    if (!page) {
      page = await this.editorDb.transaction().execute(async (trx) => {
        const content = await trx
          .insertInto('Contents')
          .returningAll()
          .values({
            model: null,
          })
          .executeTakeFirstOrThrow()

        return await trx
          .insertInto('Pages')
          .returningAll()
          .values({
            id: pageId,
            userId: user.id,
            styleGuideId: template.styleGuideId,
            contentId: content.id,
            isTemplate: user.template,
          })
          .executeTakeFirstOrThrow()
      })
    }

    const [body, css] = await getBodyAndCss(templateId, templateProjectId, this.queues, this.s3)

    // Atualiza a os dados de payments e affiliates na pagina
    const { body: patchedBody, model: patchedModel } = await this.patchPaymentLinks({
      body,
      model: template.content.model,
      templateNode,
      affiliateId,
      pageId: page.id,
    })

    // Atualiza a página
    await this.editorDb
      .updateTable('Contents')
      .where('id', '=', page.contentId)
      .set({
        model: patchedModel,
      })
      .executeTakeFirstOrThrow()

    // replica o clone para as configurações de checkout
    await this.replicateCheckoutConfig(templateId, pageId, isOriginalOwner, headers, affiliateId)

    // publica a página
    await this.queues.page.add(
      'publishV2',
      {
        pageId,
        body: patchedBody,
        css,
      },
      this.pagePublishConfig,
    )
    await this.syncPagePreview(pageId, patchedBody, css)

    return true
  }

  // ================================ AUTO SAVE ================================

  async getModel(pageId: string, ownerId: string, isTemplate: boolean) {
    let pageContent = await this.editorDb
      .selectFrom('Contents')
      .leftJoin('Pages', 'Pages.contentId', 'Contents.id')
      .selectAll('Contents')
      .where('Pages.id', '=', pageId)
      .where('Pages.userId', '=', ownerId)
      .executeTakeFirst()

    // TODO a regra de nao existir criar uma nova pagina vazia é  realmente um caso de uso ?
    // caso nao tenha conteudo, cria uma pagina e conteudo novos
    if (!pageContent) {
      pageContent = await this.editorDb.transaction().execute(async (trx) => {
        const content = await trx
          .insertInto('Contents')
          .returningAll()
          .values({
            model: null,
          })
          .executeTakeFirstOrThrow()

        // cria uma pagina nova e associa ao conteudo
        await trx
          .insertInto('Pages')
          .returningAll()
          .values({
            id: pageId,
            userId: ownerId,
            contentId: content.id,
            isTemplate,
          })
          .executeTakeFirstOrThrow()

        return content
      })
    }
    return pageContent.model
  }

  async updateModel(
    pageId: string,
    { model, html, css, isAutoSave }: AutoSaveUpdateSchema,
    ownerId: string,
    isTemplate: boolean,
  ) {
    const page = await this.editorDb
      .updateTable('Pages')
      .returningAll()
      .where('id', '=', pageId)
      .where('userId', '=', ownerId)
      .set({
        isTemplate,
      })
      .executeTakeFirstOrThrow()

    this.editorDb
      .updateTable('Contents')
      .returningAll()
      .where('id', '=', page.contentId)
      .set({
        model,
      })
      .executeTakeFirstOrThrow()

    await this.syncPagePreview(pageId, html, css)

    if (!isAutoSave) {
      await this.editorDb
        .insertInto('ContentVersions')
        .returningAll()
        .values({
          contentId: page.contentId,
          model,
        })
        .executeTakeFirstOrThrow()
    }

    return true
  }
}
