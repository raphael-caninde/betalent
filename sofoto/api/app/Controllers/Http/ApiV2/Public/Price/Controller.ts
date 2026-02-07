import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import {
  IMAGE_COMBO_VALUE,
  IMAGE_PACK_VALUE,
  IMAGE_VALUE,
  OLD_IMAGE_VALUE,
  SIXTHY_DAYS_IMAGE_COMBO_VALUE,
  SIXTHY_DAYS_IMAGE_PACK_VALUE,
} from 'Config/constants'

export default class Controller {
  public async index({ response }: HttpContextContract) {
    return response.ok({
      imagePrice: IMAGE_VALUE,
      imageComboPrice: IMAGE_COMBO_VALUE,
      imagePackPrice: IMAGE_PACK_VALUE,
      oldImagePrice: OLD_IMAGE_VALUE,
      sixthyDaysImagePackPrice: SIXTHY_DAYS_IMAGE_PACK_VALUE,
      sixthyDaysImageComboPrice: SIXTHY_DAYS_IMAGE_COMBO_VALUE,
    })
  }
}
