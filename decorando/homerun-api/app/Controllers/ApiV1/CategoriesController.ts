import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Category from 'App/Models/Category'
import CategoryStoreValidator from 'App/Validators/CategoryStoreValidator'
import CategoryUpdateValidator from 'App/Validators/CategoryUpdateValidator'
import Drive from '@ioc:Adonis/Core/Drive'
import randomstring from 'randomstring'
import { schema } from '@ioc:Adonis/Core/Validator'

const CategoryPaginateValidator = {
  schema: schema.create({
    page: schema.number.optional(),
    limit: schema.number.optional(),
    search: schema.string.optional(),
  }),
  messages: {
    'page.number': 'Page must be a number',
    'limit.number': 'Limit must be a number',
  },
}

export default class CategoriesController {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, limit = 10, search } = await request.validate(CategoryPaginateValidator)

    const categories = await Category.query()
      .if(search, (builder) => builder.whereILike('name', `%${search}%`))
      .paginate(page, limit)

    return response.ok(categories)
  }

  public async store({ request, response }: HttpContextContract) {
    const { name, image } = await request.validate(CategoryStoreValidator)

    let imageName: string | null = null
    if (image) {
      imageName = `${randomstring.generate(40)}.${image.extname}`
      await image.moveToDisk('', { name: imageName }, 's3')
    }

    const category = await Category.create({
      name,
      imageUrl: imageName ? await Drive.use('s3').getUrl(imageName) : null,
    })

    return response.created(category)
  }

  public async show({ params, response }: HttpContextContract) {
    const category = await Category.findOrFail(params.id)
    return response.ok(category)
  }

  public async update({ request, response, params }: HttpContextContract) {
    const { name, image } = await request.validate(CategoryUpdateValidator)
    const category = await Category.findOrFail(params.id)

    let imageName: string | null = null
    if (image) {
      imageName = `${randomstring.generate(40)}.${image.extname}`
      await image.moveToDisk('', { name: imageName }, 's3')
      category.imageUrl = await Drive.use('s3').getUrl(imageName)
    }

    category.merge({ name })
    await category.save()

    return response.ok(category)
  }

  public async destroy({ response, params }: HttpContextContract) {
    const category = await Category.findOrFail(params.id)

    if (category.imageUrl) {
      const imageName = category.imageUrl.split('/').pop()
      await Drive.use('s3').delete(imageName!)
    }

    await category.delete()
    return response.noContent()
  }
}
