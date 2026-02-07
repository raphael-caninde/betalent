import Env from '@ioc:Adonis/Core/Env'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import GoogleAuth from 'App/Models/GoogleAuth'
import GoogleDrive from 'App/Services/GoogleDrive/GoogleDrive'

export default class Controller {
  private googleDriveService = new GoogleDrive()

  public async index({ request, response }: HttpContextContract) {
    const { code, state } = request.qs()

    if (!code || !state) {
      return response.badRequest({ error: 'Missing code or user state' })
    }

    try {
      const tokens = await this.googleDriveService.getTokens(code)
      const teamId = parseInt(state)
      const expiresAt = DateTime.now().plus({ seconds: tokens.expiry_date || 3600 })

      await GoogleAuth.updateOrCreate(
        { teamId },
        {
          accessToken: tokens.access_token!,
          refreshToken: tokens.refresh_token || '',
          tokenType: tokens.token_type || 'Bearer',
          expiresIn: tokens.expiry_date || 3600,
          expiresAt,
        }
      )

      return response.redirect(`${Env.get('ADMIN_URL')}/configuracao`)
    } catch (error) {
      return response.badRequest({
        error: 'Failed to connect',
      })
    }
  }
}
