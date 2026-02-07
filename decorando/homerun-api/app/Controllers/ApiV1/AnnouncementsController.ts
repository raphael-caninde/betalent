import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Announcement from 'App/Models/Announcement'
import Class from 'App/Models/Class'
import Notification from 'App/Models/Notification'
import {
  AnnouncementCreateValidator,
  AnnouncementUpdateValidator,
  AnnouncementValidator,
} from 'App/Validators/announcements/AnnouncementValidator'

export default class AnnouncementsController {
  public async index({ request, response }: HttpContextContract) {
    let { limit, hasClass, page, search } = await request.validate(AnnouncementValidator)

    const announcements = await Announcement.query()
      .select('id', 'name', 'type', 'class_id')
      .if(hasClass, (builder) => builder.whereNotNull('classId').preload('class'))
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page ?? 1, limit ?? 10)

    return response.ok(announcements)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const announcement = await Announcement.query()
      .preload('class')
      .where('id', id)
      .firstOrNotFound()
    return response.ok(announcement)
  }

  public async store({ request, response }: HttpContextContract) {
    const { name, type, text, classId } = await request.validate(AnnouncementCreateValidator)

    const announcement = await Announcement.create({
      name: name,
      type: type,
      text: text,
      classId: classId ?? null,
    })

    let title: string
    if (classId) {
      const classes = await Class.query().where('id', classId).firstOrNotFound()
      title = `Novo comunicado - ${classes?.name}`
    } else {
      title = 'Novo comunicado '
    }

    const notification = await Notification.create({
      title: title,
      description: `Foi adicionado o comunicado - ${name}`,
      // icon: 'COMUNICADO',
      classId: classId,
      announcementId: announcement.id,
    })

    return response.created({ announcement, notification })
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { name, type, text, classId } = await request.validate(AnnouncementUpdateValidator)

    const announcement = await Announcement.findOrFail(id)

    await announcement
      .merge({
        name: name ?? announcement.name,
        type: type ?? announcement.type,
        text: text ?? announcement.text,
        classId: classId ?? announcement.classId,
      })
      .save()

    let title: string
    if (announcement.classId) {
      const classes = await Class.query().where('id', announcement.classId).firstOrNotFound()
      title = `Comunicado atualizado - ${classes?.name}`
    } else {
      title = 'Comunicado atualizado '
    }

    const notification = await Notification.create({
      title: title,
      description: `Foi adicionado o comunicado - ${name}`,
      // icon: 'COMUNICADO',
      classId: classId,
      announcementId: announcement.id,
    })

    return response.ok({ announcement, notification })
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()
    await (await Announcement.findOrFail(id)).delete()
    await Notification.query().where('announcement_id', id).delete()

    return response.noContent()
  }
}
