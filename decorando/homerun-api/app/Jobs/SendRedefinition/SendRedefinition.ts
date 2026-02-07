import Mail from '@ioc:Adonis/Addons/Mail'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import { appMail } from 'Config/app'
import Env from '@ioc:Adonis/Core/Env'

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

export default class SendRedefinition implements JobContract {
  public key = 'SendRedefinition'
  public options: JobsOptions = {
    attempts: 10,
    delay: 500,
    removeOnComplete: 10000,
  }
  public async handle(job: any) {
    const {
      data: { email, password, code, name, sendLink },
    } = job

    const link =
      sendLink === 2
        ? `${Env.get('FRONT_URL')}/login`
        : `${Env.get('FRONT_URL')}/reset-senha?code=${code}&email=${encodeURIComponent(email)}`

    const api = `${Env.get('APP_URL')}`

    let mailBody = 'email-code'
    const subject = sendLink === 2 ? 'Primeiro Acesso' : 'Redefinição de senha'
    if (sendLink === 2) {
      mailBody = 'email-webhook'
    } else if (sendLink === 1) {
      mailBody = 'email-redefinition'
    }

    await Mail.send((message) => {
      message.from(appMail).to(email).subject(subject).htmlView(`emails/${mailBody}`, {
        api: api,
        link: link,
        name: name,
        login: email,
        password: password,
        code: code,
      })
    })
  }
}
