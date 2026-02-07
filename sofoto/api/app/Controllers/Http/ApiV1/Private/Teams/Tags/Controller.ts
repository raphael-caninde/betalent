import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import BadRequestException from 'App/Exceptions/BadRequestException'
import Tag from 'App/Models/Tag'
import User from 'App/Models/User'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Tag/Validator'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Teams/Tags/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer, auth }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)
    const user = auth.user as User
    const { teamId: filterTeamId } = await request.validate(IndexValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const teamTags = await Tag.query()
      .preload('parent')
      .preload('team')
      .withCount('images', (builder) => builder.as('uploads'))
      .if(search, (builder) => builder.whereLike('title', search!).orWhereLike('type', search!))
      .if(
        (teamId && user.role === 'admin') ||
          (filterTeamId && filterTeamId !== 'all' && user.role === 'master'),
        (builder) => {
          return builder.where('teamId', user.role === 'master' ? Number(filterTeamId) : teamId)
        }
      )
      .paginate(page, Number(perPage))

    return response.ok({
      data: teamTags.all().map(({ id, title, type, parent, $extras: { uploads }, team }) => ({
        id,
        title,
        type,
        parent: parent && {
          id: parent.id,
          title: parent.title,
        },
        uploads,
        teamId: team.id,
        teamName: team.name,
      })),
      meta: teamTags.getMeta(),
    })
  }

  public async store({ request, response, bouncer }: HttpContextContract) {
    const { parentId, title, type } = await request.validate(StoreValidator)

    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const tag = await Tag.query().where('teamId', teamId).andWhere('title', title).first()

    if (tag) {
      tag.merge({ parentId, type })
      await tag.save()
    } else {
      await Tag.create({ parentId, title, type, teamId: Number(teamId) })
    }

    response.created()
  }

  public async destroy({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrTeamAdmin', Number(teamId))

    const tag = await Tag.query()
      .preload('images')
      .preload('children', (builder) => {
        builder.whereHas('images', () => {})
      })
      .where('id', id)
      .andWhere('teamId', teamId)
      .firstOrNotFound()

    if (tag.images.length || tag.children.length) {
      throw new BadRequestException('You cannot delete a tag with images')
    }

    await tag.delete()

    return response.noContent()
  }
}
