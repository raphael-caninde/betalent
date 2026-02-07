import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Tag from 'App/Models/Tag'

export default class Controller {
  public async index({ response }: HttpContextContract) {
    const queryMainTypes = Tag.query().preload('children').where('type', 'mainType')
    const queryGenerics = Tag.query().where('type', 'generic')

    const [mainTypes, generics] = await Promise.all([queryMainTypes, queryGenerics])

    return response.ok({
      mainTypes: mainTypes.map(({ id, title, children }) => ({
        id,
        title,
        subTypes: children.map(({ id, title }) => ({ id, title })),
      })),
      generic: generics.map(({ id, title }) => ({
        id,
        title,
      })),
    })
  }
}
