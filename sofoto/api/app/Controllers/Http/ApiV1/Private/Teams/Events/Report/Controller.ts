import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import Tag from 'App/Models/Tag'
import Team from 'App/Models/Team'
import User from 'App/Models/User'
import { EventIdParamsValidator, TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer }: HttpContextContract) {
    const {
      params: { eventId: id },
    } = await request.validate(EventIdParamsValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const images = await Image.query()
      .where('event_id', id)
      .preload('tags')
      .preload('owner')
      .preload('tags')

    const owners = await User.query()
      .select('users.id', 'name')
      .joinRaw('INNER JOIN images ON users.id = images.owner_id AND images.event_id = ?', [id])
      .groupBy('users.id')

    const team = await Team.query().where('id', teamId).firstOrFail()

    const tags = await Tag.query()
      .where('team_id', team.id)
      .whereIn('type', ['mainType', 'generic'])
      .preload('children')

    const report: Array<{
      [key: string]: {
        hasSecondaryTags: boolean
        total: number
        imagesByTags: Array<{
          total?: number
          secondary: string | null
          totalImages: Array<{
            tag: string
            total: Array<{
              creator: string
              total: number
            }>
          }>
        }>
      }
    }> = []
    const mainTags = tags.filter((tag) => tag.type === 'mainType')
    const genericTags = tags.filter((tag) => tag.type === 'generic')

    for (const tag of mainTags) {
      const tagImages = images.filter((image) =>
        image.tags.find((imageTag) => imageTag.id === tag.id)
      )

      const separatedByTagImages: Array<{
        tag: string
        images: Array<Image>
      }> = []

      if (tag.children.length > 0) {
        for (const subtype of tag.children) {
          separatedByTagImages.push({
            tag: subtype.title,
            images: tagImages.filter((image) =>
              image.tags.find((imageTag) => imageTag.id === subtype.id)
            ),
          })
        }
      }

      if (separatedByTagImages.length > 0) {
        report.push({
          [tag.title]: {
            hasSecondaryTags: true,
            total: tagImages.length,
            imagesByTags: tag.children.map((subtype) => ({
              total: tagImages.filter((image) =>
                image.tags.find((subTag) => subTag.id === subtype.id)
              ).length,
              secondary: subtype.title,
              totalImages: genericTags.map((generic) => ({
                tag: generic.title,
                total: owners.map((owner) => ({
                  creator: owner.name,
                  total: tagImages.filter(
                    (image) =>
                      image.owner.id === owner.id &&
                      image.tags.find((subTag) => subTag.id === subtype.id) &&
                      image.tags.find((genTag) => genTag.id === generic.id)
                  ).length,
                })),
              })),
            })),
          },
        })
      } else {
        report.push({
          [tag.title]: {
            hasSecondaryTags: false,
            total: tagImages.length,
            imagesByTags: [
              {
                secondary: null,
                totalImages: genericTags.map((generic) => ({
                  tag: generic.title,
                  total: owners.map((owner) => ({
                    creator: owner.name,
                    total: tagImages.filter(
                      (image) =>
                        image.owner.id === owner.id &&
                        image.tags.find((genTag) => genTag.id === generic.id)
                    ).length,
                  })),
                })),
              },
            ],
          },
        })
      }
    }

    return response.ok(report)
  }
}
