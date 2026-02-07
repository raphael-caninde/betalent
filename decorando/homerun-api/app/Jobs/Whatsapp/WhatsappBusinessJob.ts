/* eslint-disable camelcase */
import { JobContract } from '@ioc:Rocketseat/Bull'

import WhatsappEvent from 'App/Models/WhatsappEvent'
import WhatsappEventClient from 'App/Models/WhatsappEventClient'
/*
|--------------------------------------------------------------------------
| Job setup
|--------------------------------------------------------------------------
|
| This is the basic setup for creating a job, but you can override
| some settings.
|
| You can get more details by looking at the bullmq documentation.
| https://docs.bullmq.io/
*/

export default class WhatsappBusinessJob implements JobContract {
  public key = 'WhatsappBusinessJob'

  public async handle(job: {
    data: {
      webhookData: any
    }
  }) {
    const {
      data: { webhookData },
    } = job
    let eventClient: WhatsappEventClient | null = null

    if (webhookData?.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]) {
      eventClient = await WhatsappEventClient.updateOrCreate(
        {
          waId: webhookData.entry[0].changes[0].value.contacts[0].wa_id,
        },
        {
          waId: webhookData.entry[0].changes[0].value.contacts[0].wa_id,
          ctwaId: null,
          phoneNumber: webhookData.entry[0].changes[0].value.contacts[0].wa_id,
        }
      )
    }

    await WhatsappEvent.create({
      whatsappClientId: eventClient ? eventClient.id : null,
      webhookData: webhookData,
    })
  }
}
