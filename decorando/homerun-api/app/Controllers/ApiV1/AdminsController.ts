import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Admin from 'App/Models/Admin'
import Drive from '@ioc:Adonis/Core/Drive'
import {
  AdminPaginateValidator,
  AdminStoreValidator,
  AdminUpdateValidator,
} from 'App/Validators/admins/AdminValidator'
import randomstring from 'randomstring'

export default class AdminsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(AdminPaginateValidator)

    const admins = await Admin.query()
      .preload('roles', (roleBuilder) => {
        return roleBuilder.select('id', 'name')
      })
      .if(search, (builder) =>
        builder.whereILike('name', `%${search}%`).orWhereILike('email', `%${search}%`)
      )
      .paginate(page, limit)

    return response.ok(admins)
  }

  public async store({ request, response }: HttpContextContract) {
    const { roles, image, ...payload } = await request.validate(AdminStoreValidator)
    let imageName = randomstring.generate() + '.png'
    if (image) {
      await image.moveToDisk('', { name: imageName }, 's3')

      imageName = (await Drive.use('s3').exists(imageName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
        : ''
    }

    const admin = await Admin.create({ ...payload, imageUrl: image ? imageName : '' })

    admin.related('roles').sync(roles)

    return response.ok(admin)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const admin = await Admin.query()
      .preload('roles', (roleBuilder) => {
        return roleBuilder.select('id', 'name')
      })
      .where('id', id)
      .firstOrFail()

    return response.ok(admin)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const { image, roles, ...payload } = await request.validate(AdminUpdateValidator)
    const admin = await Admin.findOrFail(id)

    let imageName = randomstring.generate() + '.png'

    if (image) {
      if (admin.imageUrl) {
        await Drive.use('s3').delete(admin.imageUrl)
      }

      await image.moveToDisk('', { name: imageName }, 's3')

      imageName = (await Drive.use('s3').exists(imageName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
        : ''
    }

    await admin.merge({ ...payload, imageUrl: image ? imageName : admin.imageUrl }).save()

    admin.related('roles').sync(roles)

    return response.ok(admin)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const admin = await Admin.query().where('id', id).firstOrFail()
    if (admin.imageUrl) {
      await Drive.use('s3').delete(admin.imageUrl)
    }

    admin.delete()
    return response.noContent()
  }
}
