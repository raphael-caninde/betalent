import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import iconv from 'iconv-lite'

import Tag from 'App/Models/Tag'
import { StoreValidator } from 'App/Validators/ApiV1/Private/VerifyTags/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response, bouncer }: HttpContextContract) {
    const { tags } = await request.validate(StoreValidator)
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const imageTags = await Tag.query()
      .whereRaw(
        `UPPER(title) IN (${tags
          .map((tag) => {
            const bufferLatin1 = iconv.encode(tag, 'latin1')
            const correctTag = iconv.decode(bufferLatin1, 'utf8')

            return `'${correctTag.toUpperCase().replace("'", "\\'")}'`
          })
          .join(',')})`
      )
      .preload('children')
      .where('teamId', teamId)

    const mainTags = imageTags.filter((tag) => tag.type === 'mainType')
    const subTags = imageTags.filter((tag) => tag.type === 'subType')

    if (imageTags.length !== tags.length) {
      return response.badRequest('Tags incorretas')
    }

    if (mainTags.length > 1 || subTags.length > 1) {
      return response.badRequest('A imagem possui mais de uma tag primária ou secundária.')
    }

    const mainTag = imageTags.find((tag) => tag.type === 'mainType')
    const subTag = imageTags.find((tag) => tag.type === 'subType')

    if (
      !mainTag ||
      (subTag && subTag.parentId !== mainTag.id) ||
      (mainTag.children.length > 0 && !subTag)
    ) {
      return response.badRequest('Não possui as tags necessárias')
    }

    return response.noContent()
  }
}
