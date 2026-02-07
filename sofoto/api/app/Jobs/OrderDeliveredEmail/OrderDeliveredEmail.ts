import Env from '@ioc:Adonis/Core/Env'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import sgMail from '@sendgrid/mail'

import { OrderDeliveredEmailType } from 'App/JobsTypes/JobsTypes'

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

export default class OrderDeliveredEmail implements JobContract {
  public key = 'OrderDelivered'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: OrderDeliveredEmailType) {
    const {
      data: { email, orderNumber, type },
    } = job

    sgMail.setApiKey(Env.get('SENDGRID_API_KEY'))

    const templates = {
      images: 'TEMPLATE_ORDER_DELIVERED',
      physical: 'TEMPLATE_ORDER_DELIVERED_PHYSICAL',
    }

    sgMail
      .send({
        from: 'sofotobr@gmail.com',
        to: email,
        bcc: 'sofotobr@gmail.com',
        templateId: Env.get(templates[type]),
        dynamicTemplateData: {
          orderNumber,
        },
      })
      .catch((err) => {
        throw new Error(err)
      })
  }
}
