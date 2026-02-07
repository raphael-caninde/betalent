import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import ClientCart, { ItemType, ItemsType } from 'App/Models/ClientCart' // Add ItemType import
import Team from 'App/Models/Team'
import {
  FormatImages,
  FormatPhysicalProducts,
  InsertItemInCart,
  removeItemFromCart,
} from 'App/Utils/ClientCartControl'
import { IndexValidator, StoreValidator } from 'App/Validators/ApiV2/Public/ClientCart/Validator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { clientId } = await request.validate(IndexValidator)
    const cart = await ClientCart.query().where('clientId', clientId).whereNull('orderId').first()

    if (!cart) return {}

    const formattedPhysical = await FormatPhysicalProducts(cart.items as ItemsType)
    const formattedItems = await FormatImages(formattedPhysical as ItemsType)

    await cart.merge({ items: formattedItems }).save()

    return response.ok(cart)
  }

  public async store({ response, request }: HttpContextContract) {
    const { clientId, item, action, itemType, teamSlug, overwrite } = await request.validate(
      StoreValidator
    )

    const cartItemType = itemType as ItemType

    const clientCart = await ClientCart.firstOrCreate(
      { clientId, orderId: null },
      {
        clientId,
        items: { image: [], physical: [], digital: [] },
        guestIp: null,
      }
    )

    if (teamSlug) {
      const team = await Team.query().where('slug', teamSlug).firstOrNotFound()

      if (
        clientCart.teamId &&
        team.id !== clientCart.teamId &&
        !overwrite &&
        itemType === 'image'
      ) {
        return response.notModified({ message: 'Carrinho já contém items de outra empresa.' })
      }

      if (
        (team.id !== clientCart.teamId && overwrite) ||
        !clientCart.teamId ||
        itemType === 'physical'
      ) {
        await clientCart
          .merge({
            items: { image: [], physical: [], digital: [] },
            teamId: team.id,
          })
          .save()
      }
    }

    let newCart: ItemsType

    switch (action) {
      case 'insert':
        newCart = await InsertItemInCart(item, clientCart.items as ItemsType, cartItemType)
        break
      case 'delete':
        newCart = await removeItemFromCart(item, clientCart.items as ItemsType, cartItemType)
        break
      default:
        newCart = clientCart.items
    }

    await clientCart.merge({ items: newCart }).save()

    return response.ok({ ...clientCart.$attributes, items: newCart })
  }
}
