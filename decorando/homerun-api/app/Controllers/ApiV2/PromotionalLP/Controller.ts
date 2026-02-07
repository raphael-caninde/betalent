import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import PromotionalLandingPageLead from 'App/Models/PromotionalLandingPageLead'
import PromotionalLandingPage from 'App/Models/PromotionalLandingPage'
import { StoreValidator } from 'App/Validators/ApiV2/PromotionalLP/Validator'
import randomstring from 'randomstring'
import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'
import { DateTime } from 'luxon'
import Bull from '@ioc:Rocketseat/Bull'
import NewMember from 'App/Jobs/RDStation/NewMember'
import ClientLogin from 'App/Models/ClientLogin'

export default class Controller {
  public async index({ response }: HttpContextContract) {
    const promotionalLP = await PromotionalLandingPage.query()
      .where('is_active', true)
      .firstOrNotFound()
    return response.ok(promotionalLP)
  }

  public async store({ response, request, auth }: HttpContextContract) {
    const { name, email, token, phone } = await request.validate(StoreValidator)

    const verifyCaptcha = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${Env.get(
        'RECAPTCHA_SECRET'
      )}&response=${token}`
    )

    if (!verifyCaptcha.data.success) {
      return response.badRequest({ message: 'Captcha inválido' })
    }

    const promotionalLP = await PromotionalLandingPage.query()
      .preload('class', (builder) => builder.preload('modules'))
      .where('is_active', true)
      .firstOrNotFound()

    const randomPassword = randomstring.generate(12)

    const client = await Client.create({
      name,
      email,
      password: randomPassword,
      phone,
    })

    Bull.add(new NewMember().key, {
      name,
      email,
      phone: phone,
      interest: promotionalLP.promotionalRdstationTag,
    })

    await client.related('clientClasses').create({
      classId: promotionalLP.classId,
      expirationDate: DateTime.now().plus({ years: 99 }).toSQLDate(),
    })

    await PromotionalLandingPageLead.create({
      classId: promotionalLP.classId,
      clientId: client.id,
      promoLpId: promotionalLP.id,
    })

    const payload = await auth.use('api').attempt(email, randomPassword)

    await ClientLogin.updateOrCreate(
      { clientId: payload.user.id, platform: 'chrome' },
      {
        clientId: payload.user.id,
        platform: 'chrome',
        osVersion: 'last',
        createdAt: DateTime.now(),
      }
    )

    return response.ok({
      token: payload.token,
      courseUrl: `/cursos/meus-cursos/${promotionalLP.class.modules[0].id}`,
    })
  }
}
