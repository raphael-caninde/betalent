import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Content from 'App/Models/Content'
import { ReorderContentValidator } from 'App/Validators/contents/ContentsValidator'

export default class ContentReorderController {
  public async store({ response, request }: HttpContextContract) {
    const { contentId, newPosition } = await request.validate(ReorderContentValidator)

    const content = await Content.findOrFail(contentId)

    let lowerPosition: number = 0
    let higherPosition: number = 0

    if (newPosition === 0) {
      return response.abort({ message: 'new position need to be bigger than 0' })
    } else if (content!.position === newPosition) {
      return response.abort({ message: 'same position' })
    } else if (content!.position > newPosition) {
      lowerPosition = newPosition
      higherPosition = content!.position
    } else {
      lowerPosition = content!.position
      higherPosition = newPosition
    }

    const contents = await Content.query()
      .where('module_id', content.moduleId)
      .andWhere((builder) => {
        builder
          .where('position', '>=', lowerPosition)
          .andWhere('position', '<=', higherPosition)
          .orWhereNull('position')
      })
      .orderBy('position', 'asc')

    const modulesArray = contents.map((content, index) => {
      let position = 0
      if (content.id === contentId) {
        position = newPosition
      }

      if (content.id !== contentId) {
        if (lowerPosition === newPosition) {
          position = content.position + 1
        } else if (!content.position) {
          position = index + 1
        } else {
          position = content.position - 1
        }
      }
      return {
        id: content.id,
        position: position,
      }
    })
    await Content.updateOrCreateMany('id', modulesArray)

    return response.ok(modulesArray)
  }
}
