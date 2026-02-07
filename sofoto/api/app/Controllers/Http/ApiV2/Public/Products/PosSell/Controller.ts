import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'

import Product from 'App/Models/Product'

export default class Controller {
  public async index({ response }: HttpContextContract) {
    const products = await Product.query().whereIn('price', (builder) => {
      builder.from('products').select(Database.raw('MIN(price)')).groupBy('subTypeId')
    })

    return response.ok(products)
  }
}
