import Env from '@ioc:Adonis/Core/Env'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import sgMail from '@sendgrid/mail'

import { ForgotPasswordEmailType } from 'App/JobsTypes/JobsTypes'

export default class ForgotPasswordEmail implements JobContract {
  public key = 'ForgotPassword'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: ForgotPasswordEmailType) {
    const {
      data: { email, token },
    } = job

    const forgotUrl = `${Env.get('FRONT_URL')}/redefinir-senha?token=${token}`

    sgMail.setApiKey(Env.get('SENDGRID_API_KEY'))
    sgMail
      .send({
        from: 'sofotobr@gmail.com',
        to: email,
        templateId: Env.get('TEMPLATE_FORGOT_PASSWORD'),
        dynamicTemplateData: {
          link: forgotUrl,
        },
      })
      .catch((err) => {
        throw new Error(err)
      })
  }
}
