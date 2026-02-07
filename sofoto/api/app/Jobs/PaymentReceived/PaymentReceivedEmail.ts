import Env from '@ioc:Adonis/Core/Env'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import sgMail from '@sendgrid/mail'

import { PaymentReceivedEmailType } from 'App/JobsTypes/JobsTypes'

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

export default class PaymentReceivedEmail implements JobContract {
  public key = 'PaymentReceivePaymentReceivedEmail'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public async handle(job: PaymentReceivedEmailType) {
    const {
      data: { email },
    } = job

    sgMail.setApiKey(Env.get('SENDGRID_API_KEY'))
    sgMail
      .send({
        from: 'sofotobr@gmail.com',
        to: email,
        templateId: Env.get('TEMPLATE_PAYMENT_RECEIVED'),
        bcc: 'sofotobr@gmail.com',
      })
      .catch((err) => {
        throw new Error(err)
      })
  }
}
