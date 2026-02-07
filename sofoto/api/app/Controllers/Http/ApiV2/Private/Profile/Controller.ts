import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import randomstring from 'randomstring'

import Client from 'App/Models/Client'
import { StoreValidator } from 'App/Validators/ApiV2/Private/Profile/Validator'

export default class Controller {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user! as Client
    const avatar = user.profilePicture
      ? await (Drive.use('profile') as S3Driver).getSignedUrl(user.profilePicture)
      : null

    return response.ok({ ...user.serialize(), profilePicture: avatar })
  }

  public async store({ response, request, auth }: HttpContextContract) {
    const { telephone, name, email, cpf, bike, instagram, avatar } = await request.validate(
      StoreValidator
    )
    const user = auth.user! as Client
    const avatarName = `${randomstring.generate(40)}.png`

    await avatar?.moveToDisk('', { name: avatarName }, 'profile')

    if (user.profilePicture) {
      await Drive.use('profile').delete(user.profilePicture)
    }
    await user
      .merge({ telephone, name, email, cpf, bike, instagram, profilePicture: avatarName })
      .save()

    return response.noContent()
  }
}
