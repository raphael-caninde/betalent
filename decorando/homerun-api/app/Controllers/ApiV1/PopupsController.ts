import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Popup from 'App/Models/Popup'
import Drive from '@ioc:Adonis/Core/Drive'
import randomstring from 'randomstring'
import { PopupPaginateValidator, PopupStoreValidator } from 'App/Validators/popups/PopupValidator'

export default class PopupsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(PopupPaginateValidator)

    const popups = await Popup.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .preload('class')
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    return response.ok(popups)
  }

  public async store({ request, response }: HttpContextContract) {
    const payload = await request.validate(PopupStoreValidator)

    const mobilePictureInput = request.file('mobilePicture')
    const desktopPictureInput = request.file('desktopPicture')
    const mobilePictureName = `${randomstring.generate(30)}.png`
    const desktopPictureName = `${randomstring.generate(30)}.png`

    if (mobilePictureInput) {
      await mobilePictureInput.moveToDisk('', { name: mobilePictureName }, 's3')
    }

    if (desktopPictureInput) {
      await desktopPictureInput.moveToDisk('', { name: desktopPictureName }, 's3')
    }

    const popup = await Popup.create({
      ...payload,
      startAt: payload.startAt?.startOf('day'),
      endAt: payload.endAt?.endOf('day'),
      mobilePicture: mobilePictureName,
      desktopPicture: desktopPictureName,
    })

    return response.ok(popup)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const popup = await Popup.query().preload('class').where('id', id).firstOrNotFound()

    return response.ok(popup)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const payload = await request.validate(PopupStoreValidator)
    const mobilePictureInput = request.file('mobilePicture')
    const desktopPictureInput = request.file('desktopPicture')
    const popup = await Popup.query().where('id', id).firstOrNotFound()

    const mobilePictureName = `${randomstring.generate(30)}.png`
    const desktopPictureName = `${randomstring.generate(30)}.png`

    if (mobilePictureInput) {
      await Drive.use('s3')
        .exists(popup.mobilePicture)
        .then(async () => {
          await Drive.use('s3').delete(popup.mobilePicture)
        })
      await mobilePictureInput.moveToDisk('', { name: mobilePictureName }, 's3')
    }
    if (desktopPictureInput) {
      await Drive.use('s3')
        .exists(popup.desktopPicture)
        .then(async () => {
          await Drive.use('s3').delete(popup.desktopPicture)
        })
      await desktopPictureInput.moveToDisk('', { name: desktopPictureName }, 's3')
    }

    await popup
      .merge({
        accessTime: payload.accessTime,
        classId: payload.classId,
        forPaidClasses: payload.forPaidClasses,
        link: payload.link,
        onClose: payload.onClose,
        onOpen: payload.onOpen,
        delay: payload.delay,
        startAt: payload.startAt?.startOf('day'),
        endAt: payload.endAt?.endOf('day'),
        ...(mobilePictureInput ? { mobilePicture: mobilePictureName } : {}),
        ...(desktopPictureInput ? { desktopPicture: desktopPictureName } : {}),
      })
      .save()

    return response.ok(popup)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await Popup.query().where('id', id).delete()

    return response.noContent()
  }
}
