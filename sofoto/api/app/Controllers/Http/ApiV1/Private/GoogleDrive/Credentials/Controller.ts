/* eslint-disable camelcase */
import Env from '@ioc:Adonis/Core/Env'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import GoogleAuth from 'App/Models/GoogleAuth'
import User from 'App/Models/User'
import GoogleDrive from 'App/Services/GoogleDrive/GoogleDrive'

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
      const googleDriveService = new GoogleDrive()

      const token = await googleDriveService.refreshAccessToken(googleAuth.refreshToken)

      return response.ok({
        token: token.access_token,
        clientId: Env.get('GOOGLE_CLIENT_ID'),
        developerKey: Env.get('GOOGLE_DEVELOPER_KEY'),
      })
    } catch (error) {
      return response.badRequest({
        error: 'Failed to refresh token',
        details: error.message,
      })
    }
  }
}
