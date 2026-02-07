import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Order from 'App/Models/Order'
import User from 'App/Models/User'
import {
  DestroyValidator,
  StoreValidator,
  UpdateValidator,
} from 'App/Validators/ApiV1/Private/Team/User/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdUserParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer, auth }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const user = auth.user! as User

    const users = await User.query()
      .if(user.role !== 'master', (builder) => builder.where('teamId', teamId))
      .withCount('images', (builder) => builder.as('uploads'))
      .if(search, (builder) => builder.whereLike('name', search!).orWhereLike('email', search!))
      .paginate(page, Number(perPage))

    return response.ok({
      data: users
        .all()
        .map(
          ({ id, name, email, role, profilePicture, isActive, camera, $extras: { uploads } }) => ({
            id,
            name,
            email,
            role,
            profilePicture,
            uploads,
            isActive,
            camera,
          })
        ),
      meta: users.getMeta(),
    })
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const { email, name, password, role, userTeamId } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    await User.create({ teamId: Number(userTeamId), email, name, password, role })

    response.created()
  }

  public async show({ request, response, auth, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const {
      params: { id },
    } = await request.validate(IdUserParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const userQuery = User.query()
      .if(auth.use('admin').user!.role !== 'master', (builder) => builder.where('teamId', teamId))
      .withCount('images', (builder) => builder.as('uploads'))
      .preload('team')
      .where('id', id)
      .firstOrNotFound()

    const orderQuery = await Order.query()
      .preload('images')
      .whereHas('images', (builder) => builder.where('ownerId', id))
      .where('status', 'paid')

    let sells = 0
    let sellsValue = 0

    orderQuery.forEach((order) => {
      const orderImagesTotal = order.images.length
      const ownerImagesTotal = order.images.filter((image) => image.ownerId === Number(id)).length

      sells += ownerImagesTotal
      sellsValue += (order.value / orderImagesTotal) * ownerImagesTotal
    })

    const [userResponse] = await Promise.all([userQuery])

    const {
      name,
      email,
      role,
      team,
      profilePicture,
      $extras: { uploads },
    } = userResponse

    return response.ok({
      name,
      email,
      role,
      team,
      profilePicture,
      uploads,
      sells,
      sellsValue: sellsValue || 0,
    })
  }

  public async update({ request, response, auth, bouncer }: HttpContextContract) {
    const { email, name, role, camera } = await request.validate(UpdateValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const {
      params: { id },
    } = await request.validate(IdUserParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const user = await User.query()
      .if(auth.use('admin').user!.role !== 'master', (builder) => builder.where('teamId', teamId))
      .where('id', id)
      .firstOrNotFound()

    await user.merge({ name, email, role, camera }).save()

    return response.noContent()
  }

  public async destroy({ request, response, auth, bouncer }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)
    const {
      params: { id },
    } = await request.validate(IdUserParamsValidator)

    const { forceDelete } = await request.validate(DestroyValidator)
    const user = User.query()
      .if(auth.use('admin').user!.role !== 'master', (builder) => builder.where('teamId', teamId))
      .where('id', id)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    if (forceDelete) {
      await user.delete()

      return response.noContent()
    }

    await user.inactivate()

    return response.noContent()
  }
}
