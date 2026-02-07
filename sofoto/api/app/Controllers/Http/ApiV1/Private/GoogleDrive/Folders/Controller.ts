/* eslint-disable camelcase */
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'

import DriveGetOrderImages from 'App/Jobs/Drive/GetOrderImages'
import { DriveGetOrderImagesJobType } from 'App/JobsTypes/JobsTypes'
import GoogleAuth from 'App/Models/GoogleAuth'
import User from 'App/Models/User'
import { StoreValidator } from 'App/Validators/ApiV1/Private/GoogleDrive/Folders/Validator'

export default class Controller {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as User

    const googleAuth = await GoogleAuth.query().where('teamId', user.teamId).first()

    if (!googleAuth) {
      return response.unauthorized({
        error: 'Google Drive not connected',
        needsConnection: true,
      })
    }

    try {
      await Bull.add<DriveGetOrderImagesJobType>(
        new DriveGetOrderImages().key,
        {
          rootFolderId: googleAuth.rootFolderId,
          googleAuthId: googleAuth.id,
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000,
          },
        }
      )

      return response.ok({
        message: 'Image processing job started successfully',
      })
    } catch (error) {
      return response.badRequest({
        error: 'Failed to start image processing job',
        details: error.message,
      })
    }
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const { rootFolderId } = await request.validate(StoreValidator)
    const user = auth.user as User

    const googleAuth = await GoogleAuth.query().where('teamId', user.teamId).first()

    if (!googleAuth) {
      return response.unauthorized({
        error: 'Google Drive not connected',
        needsConnection: true,
      })
    }

    await googleAuth.merge({ rootFolderId }).save()

    return response.created()
  }
}
