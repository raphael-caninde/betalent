import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import PopupTracking from 'App/Models/PopupsTrackings'

import { StorePopupValidator } from 'App/Validators/PopupTracking/Validator'
import { DateTime } from 'luxon'

export default class PopupTrackingsController {
  public async store({ request, response, auth }: HttpContextContract) {
    const { popupId } = await request.validate(StorePopupValidator)

    const user = auth.user as Client

    const clickDate = DateTime.local().startOf('day')

    const popupTracking = await PopupTracking.query()
      .where('popup_id', popupId)
      .where('click_date', clickDate.toISODate())
      .where('client_id', user.id)
      .first()

    if (popupTracking) {
      popupTracking.merge({
        totalClicks: popupTracking.totalClicks + 1,
      })

      await popupTracking.save()

      return response.noContent()
    }

    await PopupTracking.create({
      popupId,
      clickDate: clickDate.toFormat('yyyy-MM-dd HH:mm:ss'),
      clientId: user.id,
    })

    return response.noContent()
  }
}
