import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Content from 'App/Models/Content'
import {
  ContentsPaginateValidator,
  ContentsStoreValidator,
} from 'App/Validators/contents/ContentsValidator'
import ReorderContent from 'App/Jobs/ReorderContent/ReorderContent'
import Bull from '@ioc:Rocketseat/Bull'

export default class ContentsController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit, moduleId, search } = await request.validate(ContentsPaginateValidator)

    const contents = await Content.query()
      .where('module_id', moduleId)
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .orderBy([
        {
          column: 'module_id',
          order: 'asc',
        },
        {
          column: 'position',
          order: 'asc',
        },
      ])
      .paginate(page, limit)

    return response.ok(contents)
  }

  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const contents = await Content.query().preload('files').where('id', id).firstOrNotFound()

    return response.ok(contents)
  }

  public async store({ response, request }: HttpContextContract) {
    try {
      const { name, description, day, expirationDate, fileIds, moduleId } = await request.validate(
        ContentsStoreValidator
      )
      const contentPosition = await Content.query()
        .where('module_id', moduleId)
        .orderBy('position', 'desc')
        .first()
      const position = contentPosition ? contentPosition?.position + 1 : 1

      const contents = await Content.create({
        name,
        description,
        day,
        expirationDate,
        moduleId,
        position,
      })
      if (fileIds && fileIds.length > 0) {
        contents.related('files').sync(fileIds)
      }
      return response.ok(contents)
    } catch (error) {
      return response.ok({ message: error.messages ?? error.message })
    }
  }

  public async update({ response, request }: HttpContextContract) {
    try {
      const { id } = request.params()
      const { name, description, day, expirationDate, fileIds, moduleId } = await request.validate(
        ContentsStoreValidator
      )

      const content = await Content.query().where('id', id).first()

      if (!content) {
        return response.abort({ message: 'content not found' })
      }

      let position = content.position
      if (content.moduleId !== moduleId) {
        Bull.add(new ReorderContent().key, {
          matterId: content.moduleId,
          position: content.position,
        })

        const lastPosition = await Content.query()
          .where('module_id', moduleId)
          .orderBy('position', 'desc')
          .first()

        position = lastPosition ? lastPosition.position + 1 : 1
      }

      await content.merge({ name, description, day, expirationDate, moduleId, position }).save()
      if (fileIds && fileIds.length > 0) {
        content.related('files').sync(fileIds)
      }
      return response.ok(content)
    } catch (error) {
      return response.ok({ message: error.messages ?? error.message })
    }
  }

  public async destroy({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const content = await Content.query().where('id', id).firstOrNotFound()

    Bull.add(new ReorderContent().key, {
      moduleId: content.moduleId,
      position: content.position,
    })

    await content.delete()

    return response.noContent()
  }
}
