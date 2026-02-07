import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Content from 'App/Models/Content'
import Module from 'App/Models/Module'
import Database from '@ioc:Adonis/Lucid/Database'
import { schema } from '@ioc:Adonis/Core/Validator'
import Client from 'App/Models/Client'
import ModuleClientStatus from 'App/Models/ModuleClientStatus'
import { DateTime } from 'luxon'
import ClientLastAccessModule from 'App/Models/ClientLastAcessModule'

export default class ContentsController {
  public async index({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { moduleId } = request.qs()

    const module = await Module.query().where('id', moduleId).firstOrNotFound()

    const contents = await Content.query()
      .where('module_id', moduleId)
      .withCount('status', (statusQuery) => {
        statusQuery.where('client_id', user.id).where('is_finished', true).as('is_finished')
      })
      .withCount('status', (statusQuery) => {
        statusQuery.where('is_finished', true).as('timesFinished')
      })
      .withCount('files', (statusQuery) => {
        statusQuery.as('pdfs')
      })
      .orderBy('position')

    await ClientLastAccessModule.updateOrCreate(
      {
        clientId: user.id,
        moduleId: moduleId,
      },
      {
        clientId: user.id,
        moduleId: moduleId,
        lastAccess: DateTime.now().toFormat('yyyy-MM-dd HH:mm:ss'),
      }
    )

    return response.ok({ contents: contents, module })
  }

  public async show({ request, response, auth }: HttpContextContract) {
    try {
      const user = auth.user as Client

      const { id } = request.params()

      const content = await Content.query()
        .preload('files', (filesQuery) => {
          filesQuery
            .select('id', 'library_id', 'file', 'name')
            .select(Database.raw('CONCAT("/api/v2/downloadPdf/", library_files.file) as url'))
            .withCount('client', (statusQuery) => {
              statusQuery.where('client_id', user.id).as('downloaded')
            })
        })
        .withCount('status', (statusQuery) => {
          statusQuery.where('client_id', user.id).where('is_finished', true).as('is_finished')
        })
        .preload('module')
        .where('contents.id', id)
        .firstOrNotFound()

      const backContentPromisse = Content.query()
        .select('id', 'name')
        .where('module_id', content.moduleId)
        .where('position', '<', content.position)
        .orderBy('position', 'desc')
        .first()

      const nextContentPromisse = Content.query()
        .select('id', 'name')
        .where('module_id', content.moduleId)
        .where('position', '>', content.position)
        .orderBy('position')
        .first()

      const [backContent, nextContent] = await Promise.all([
        backContentPromisse,
        nextContentPromisse,
      ])

      const clientClassModule = await Module.query()
        .where('id', content.moduleId)
        .whereHas('classes', (builder) => builder.where('module_id', content.moduleId))
        .preload('classes', (builder) =>
          builder
            .whereHas('clients', (builder) => builder.where('client_id', user.id))
            .preload('clients', (builder) => builder.where('client_id', user.id))
        )
        .first()

      if (!clientClassModule?.classes.length) {
        return response.ok({
          next: nextContent ? { id: nextContent.id, name: nextContent.name } : null,
          back: backContent ? { id: backContent.id, name: backContent.name } : null,
          data: content,
        })
      }

      return response.ok({
        next: nextContent ? { id: nextContent.id, name: nextContent.name } : null,
        back: backContent ? { id: backContent.id, name: backContent.name } : null,
        data: content,
      })
    } catch (error) {
      return response.ok(error)
    }
  }

  public async markAsFinished({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { id } = request.params()
    const { isFinished } = await request.validate({
      schema: schema.create({
        isFinished: schema.boolean(),
      }),
    })

    await ModuleClientStatus.updateOrCreate(
      {
        contentId: id,
        clientId: user.id,
      },
      {
        isFinished: isFinished,
      }
    )
    return response.noContent()
  }
}
