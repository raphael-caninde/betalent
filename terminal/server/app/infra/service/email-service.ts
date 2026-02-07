import * as OneSignal from '@onesignal/node-onesignal'
import type { SendEmailDTO } from '../../core/dto/email'
import { getErrorMessage } from '~/server/errors/get-error-message'
import { templateOnesignal } from '~/server/utils/template-onesignal'

export class EmailService {
  private client: OneSignal.DefaultApi
  private defaultAppId: string
  private defaultTemplateId: string

  constructor() {
    const { env } = useRuntimeConfig()
    const configuration = OneSignal.createConfiguration({
      restApiKey: env.ONESIGNAL_API_KEY,
    })

    this.client = new OneSignal.DefaultApi(configuration)
    this.defaultAppId = env.ONESIGNAL_APP_ID
    this.defaultTemplateId = templateOnesignal.serviceOrderNotification
  }

  async sendEmail({ emails, subject, templateId, customData = {} }: SendEmailDTO): Promise<void> {
    try {
      await this.client.createNotification({
        app_id: this.defaultAppId,
        target_channel: 'email',
        email_subject: subject,
        template_id: templateId || this.defaultTemplateId,
        include_email_tokens: emails,
        custom_data: customData,
      })
    } catch (error) {
      console.error(`Failed to send email: ${getErrorMessage(error)}`)
    }
  }
}
