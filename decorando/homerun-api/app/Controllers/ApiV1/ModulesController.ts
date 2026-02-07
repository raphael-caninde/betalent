import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Module from 'App/Models/Module'
import {
  ModulesPaginateValidator,
  ModulesStoreValidator,
} from 'App/Validators/modules/ModulesValidator'
import randomstring from 'randomstring'
import Drive from '@ioc:Adonis/Core/Drive'
export default class ModulesController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit, search } = await request.validate(ModulesPaginateValidator)
    const modules = await Module.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate((page as number) || 1, (limit as number) || 20)
    return response.ok(modules)
  }
  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const module = await Module.query().preload('classes').where('id', id).firstOrNotFound()
    return response.ok(module)
  }

  public async store({ response, request }: HttpContextContract) {
    const { name, isFree, showPercentage, url, classIds, description, image, categoryId } =
      await request.validate(ModulesStoreValidator)
    const imageName = randomstring.generate(40)

    if (image) {
      await image.moveToDisk('', { name: imageName }, 's3')
    }
    const imageURL = (await Drive.use('s3').exists(imageName))
      ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
      : undefined
    const module = await Module.create({
      name,
      isFree,
      showPercentage,
      url,
      description,
      categoryId,
      image: imageURL,
    })
    module.related('classes').sync(classIds)
    return response.ok(module)
  }

  public async update({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const { name, url, isFree, showPercentage, classIds, description, image, categoryId } =
      await request.validate(ModulesStoreValidator)

    const imageName = randomstring.generate(40)
    const module = await Module.findByOrFail('id', id)
    if (image) {
      if (module.image && (await Drive.use('s3').exists(module.image))) {
        await Drive.use('s3').delete(module.image)
      }
      await image.moveToDisk('', { name: imageName }, 's3')
    }
    const imageURL = (await Drive.use('s3').exists(imageName))
      ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
      : undefined

    await module
      .merge({ name, url, isFree, showPercentage, image: imageURL, description, categoryId })
      .save()
    module.related('classes').sync(classIds)
    return response.ok(module)
  }
  public async destroy({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const module = await Module.query().where('id', id).firstOrNotFound()
    await module.delete()
    return response.noContent()
  }
}
