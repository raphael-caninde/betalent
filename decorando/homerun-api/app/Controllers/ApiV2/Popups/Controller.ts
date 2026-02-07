import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Drive from '@ioc:Adonis/Core/Drive'
import Popup from 'App/Models/Popup'
import ClassClient from 'App/Models/ClassClient'
import { DateTime } from 'luxon'

export default class Controller {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const classClients = await ClassClient.query()
      .preload('class')
      .where('client_id', user.id)
      .orderBy('created_at', 'desc')

    const hasPaidClass = classClients.some((classClient) => {
      if (classClient.expirationDate === null) {
        return false
      }
      const expirationDate = new Date(classClient.expirationDate.toString())

      return classClient.class.isPaid && expirationDate > new Date()
    })

    const popups = await Popup.query()
      .select('popups.*')
      .whereIn(
        'class_id',
        classClients.map((classClient) => classClient.class.id)
      )
      .if(
        hasPaidClass,
        (builder) => builder.where('for_paid_classes', true),
        (builder) => builder.where('for_paid_classes', false)
      )
      .orderBy('created_at', 'desc')

    const now = DateTime.now()

    const validPopups = popups.filter((popup) => {
      const isWithinDateRange =
        popup.startAt !== null && popup.endAt !== null && popup.startAt <= now && popup.endAt >= now

      if (!isWithinDateRange) {
        return false
      }

      const popupClass = classClients.find((classClient) => classClient.class.id === popup.classId)

      if (!popupClass) {
        return false
      }

      const createdAt = DateTime.fromJSDate(new Date(popupClass.createdAt!.toString()))

      return popupClass && popup.accessTime < DateTime.now().diff(createdAt, 'days').days
    })

    const processedPopups = await Promise.all(
      validPopups.map(async (popup) => ({
        ...popup.serialize(),
        mobilePicture: (await Drive.use('s3').exists(popup.mobilePicture))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(popup.mobilePicture)}`
          : '',
        desktopPicture: (await Drive.use('s3').exists(popup.desktopPicture))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(
              popup.desktopPicture
            )}`
          : '',
      }))
    )

    return response.ok(processedPopups)
  }
}
