import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Announcement from 'App/Models/Announcement'
import { AnnouncementValidator } from 'App/Validators/announcements/AnnouncementValidator'

export default class AnnouncementsController {
  public async index({ request, response }: HttpContextContract) {
    let { limit, hasClass, page } = await request.validate(AnnouncementValidator)

    const announcements = Announcement.query()
      .select('id', 'name', 'type')
      .if(hasClass, (builder) => builder.andWhereNotNull('classId'))
      .paginate(page ?? 1, limit ?? 10)

    return response.ok(await announcements)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    return response.ok(await Announcement.findOrFail(id))
  }
}
