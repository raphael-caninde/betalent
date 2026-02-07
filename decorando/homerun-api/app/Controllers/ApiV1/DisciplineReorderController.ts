import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Discipline from 'App/Models/Discipline'
import { ReorderDisciplineValidator } from 'App/Validators/disciplines/DisciplineValidator'

export default class DisciplineReorderController {
  public async store({ response, request }: HttpContextContract) {
    const { disciplineId, newPosition } = await request.validate(ReorderDisciplineValidator)

    const discipline = await Discipline.findOrFail(disciplineId)

    let lowerPosition: number = 0
    let higherPosition: number = 0

    if (newPosition === 0) {
      return response.abort({ message: 'new position need to be bigger than 0' })
    } else if (discipline!.position === newPosition) {
      return response.abort({ message: 'same position' })
    } else if (discipline!.position > newPosition) {
      lowerPosition = newPosition
      higherPosition = discipline!.position
    } else {
      lowerPosition = discipline!.position
      higherPosition = newPosition
    }

    const disciplines = await Discipline.query()
      .where('position', '>=', lowerPosition)
      .andWhere('position', '<=', higherPosition)
      .orderBy('position', 'asc')

    const disciplinesArray = disciplines.map((discipline) => {
      let position = 0
      if (discipline.id === disciplineId) {
        position = newPosition
      }
      if (discipline.id !== disciplineId) {
        if (lowerPosition === newPosition) {
          position = discipline.position + 1
        } else {
          position = discipline.position - 1
        }
      }
      return {
        id: discipline.id,
        position: position,
      }
    })
    await Discipline.updateOrCreateMany('id', disciplinesArray)

    return response.ok(disciplinesArray)
  }
}
