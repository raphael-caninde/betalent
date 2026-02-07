import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import User from 'App/Models/User'
import GoogleDrive from 'App/Services/GoogleDrive/GoogleDrive'

export default class Controller {
  private googleDriveService = new GoogleDrive()

  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as User
    const authUrl = this.googleDriveService.getAuthUrl(user.teamId.toString())

    return response.ok({
      authUrl,
    })
  }
}
