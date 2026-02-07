import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import NotFoundException from 'App/Exceptions/NotFoundException'
import Product from 'App/Models/Product'
import { UpdateValidator } from 'App/Validators/ApiV2/Private/Orders/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { perPage = 10, page = 1, search } = await request.validate(PaginatorValidator)

    if (search) {
      const productsBySearch = await Product.query()
        .whereLike('name', search!)
        .paginate(page, Number(perPage))

      return response.ok({
        data: productsBySearch.all(),
        meta: productsBySearch.getMeta(),
      })
    }

    const products = await Product.query().paginate(page, Number(perPage))

    return response.ok({
      data: products.all(),
      meta: products.getMeta(),
    })
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    try {
      const product = await Product.query().where('id', id).firstOrNotFound()

      return response.ok({
        data: product,
      })
    } catch (error) {
      throw new NotFoundException('Product Not Found')
    }
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { price, daysToDeliver } = await request.validate(UpdateValidator)

    try {
      const product = await Product.query().where('id', id).firstOrNotFound()

      await product.merge({ price, daysToDeliver }).save()

      return response.ok({
        data: product,
      })
    } catch (error) {
      throw new NotFoundException('Product Not Found')
    }
  }
}
