import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import SubMatter from 'App/Models/SubMatter'
import { ReorderSubMatterValidator } from 'App/Validators/submatters/SubMatterValidator'

export default class SubMatterReordersController {
  public async store({ response, request }: HttpContextContract) {
    const { subMatterId, newPosition } = await request.validate(ReorderSubMatterValidator)
    const subMatter = await SubMatter.findOrFail(subMatterId)

    let lowerPosition: number = 0
    let higherPosition: number = 0

    if (newPosition === 0) {
      return response.abort({ message: 'new position need to be bigger than 0' })
    } else if (subMatter!.position === newPosition) {
      return response.abort({ message: 'same position' })
    } else if (subMatter!.position > newPosition) {
      lowerPosition = newPosition
      higherPosition = subMatter!.position
    } else {
      lowerPosition = subMatter!.position
      higherPosition = newPosition
    }

    const subMatters = await SubMatter.query()
      .where('matter_id', subMatter.matterId)
      .andWhere('position', '>=', lowerPosition)
      .andWhere('position', '<=', higherPosition)
      .orderBy('position', 'asc')

    const mattersArray = subMatters.map((subMatter) => {
      let position = 0
      if (subMatter.id === subMatterId) {
        position = newPosition
      }
      if (subMatter.id !== subMatterId) {
        if (lowerPosition === newPosition) {
          position = subMatter.position + 1
        } else {
          position = subMatter.position - 1
        }
      }
      return {
        id: subMatter.id,
        position: position,
      }
    })
    await SubMatter.updateOrCreateMany(
      'id',
      mattersArray.sort((a, b) => a.position - b.position)
    )

    return response.ok(mattersArray)
  }
}
