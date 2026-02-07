import Env from '@ioc:Adonis/Core/Env'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import sgMail from '@sendgrid/mail'

import { OrderReceivedEmailType } from 'App/JobsTypes/JobsTypes'
import Team from 'App/Models/Team'
import User from 'App/Models/User'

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

export default class OrderReceivedEmail implements JobContract {
  public key = 'OrderReceivedEmail'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: OrderReceivedEmailType) {
    const {
      data: { email, orderNumber, type, orderImages, value },
    } = job

    sgMail.setApiKey(Env.get('SENDGRID_API_KEY'))

    const templates = {
      images: 'TEMPLATE_ORDER_RECEIVED_WITH_IMAGES',
      physical: 'TEMPLATE_ORDER_RECEIVED_PHYSICAL',
    }

    const teamAdmin = await User.query()
      .whereHas('team', (builder) => {
        builder.whereHas('orders', (orderBuilder) => {
          orderBuilder.where('transactionId', orderNumber)
        })
      })
      .firstOrFail()

    const team = await Team.query().where('id', teamAdmin.teamId).firstOrFail()

    const err = sgMail
      .send({
        from: 'sofotobr@gmail.com',
        to: email,
        templateId: Env.get(templates[type]),
        dynamicTemplateData: {
          orderNumber,
          teamName: team.name,
          orderImages,
          value: value.toFixed(2),
        },
        bcc: [teamAdmin.email, 'sofotobr@gmail.com'],
      })
      .catch((err) => {
        return err
      })

    if (err) {
      return err
    }
  }
}
