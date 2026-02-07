import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'
import { ClassPaginateValidator } from 'App/Validators/classes/ClassValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(ClassPaginateValidator)

    const classes = await Class.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .where('isPaid', false)
      .paginate(page, limit)

    return response.ok(classes)
  }
}
