import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Matter from 'App/Models/Matter'
import { ReorderMatterValidator } from 'App/Validators/matters/MatterValidator'

export default class MatterReorderController {
  public async store({ response, request }: HttpContextContract) {
    const { matterId, newPosition } = await request.validate(ReorderMatterValidator)

    const matter = await Matter.findOrFail(matterId)

    let lowerPosition: number = 0
    let higherPosition: number = 0

    if (newPosition === 0) {
      return response.abort({ message: 'new position need to be bigger than 0' })
    } else if (matter!.position === newPosition) {
      return response.abort({ message: 'same position' })
    } else if (matter!.position > newPosition) {
      lowerPosition = newPosition
      higherPosition = matter!.position
    } else {
      lowerPosition = matter!.position
      higherPosition = newPosition
    }

    const matters = await Matter.query()
      .where('discipline_id', matter.disciplineId)
      .andWhere('position', '>=', lowerPosition)
      .andWhere('position', '<=', higherPosition)
      .orderBy('position', 'asc')

    const mattersArray = matters.map((matter) => {
      let position = 0
      if (matter.id === matterId) {
        position = newPosition
      }
      if (matter.id !== matterId) {
        if (lowerPosition === newPosition) {
          position = matter.position + 1
        } else {
          position = matter.position - 1
        }
      }
      return {
        id: matter.id,
        position: position,
      }
    })
    await Matter.updateOrCreateMany('id', mattersArray)

    return response.ok(mattersArray)
  }
}
