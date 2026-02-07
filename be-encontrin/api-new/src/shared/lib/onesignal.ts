import * as OneSignal from '@onesignal/node-onesignal'
import { Env } from '@shared/infra/environment.js'

const configuration = OneSignal.createConfiguration({ restApiKey: Env.ONESIGNAL_API_KEY })
const client = new OneSignal.DefaultApi(configuration)

export async function sendNotification(
  title: string,
  subtitle: string,
  subscriptionIds: Array<string>,
  data: Record<string, unknown> = {},
) {
  await client.createNotification({
    app_id: Env.ONESIGNAL_APP_ID,
    headings: { en: title },
    contents: { en: subtitle },
    include_subscription_ids: subscriptionIds,
    target_channel: 'push',
    data,
  })
}

export async function sendEmail(email: string, code: string) {
  await client.createNotification({
    app_id: Env.ONESIGNAL_APP_ID,
    target_channel: 'email',
    email_subject: 'Recuperação de senha',
    template_id: 'bcad9997-15b7-48fd-b88b-949b28de9004',
    include_email_tokens: [email],
    custom_data: {
      code,
    },
  })
}
