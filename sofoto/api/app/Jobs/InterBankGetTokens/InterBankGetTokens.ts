import Encryption from '@ioc:Adonis/Core/Encryption'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'

import { InterBankGetTokensType } from 'App/JobsTypes/JobsTypes'
import TeamGateway from 'App/Models/TeamGateway'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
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

export default class InterBankGetTokens implements JobContract {
  public key = 'InterBankGetTokens'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: InterBankGetTokensType) {
    const {
      data: { teamId },
    } = job

    const teamGateway = await TeamGateway.query()
      .preload('gateway')
      .where('teamId', teamId)
      .firstOrNotFound()

    const payment = PaymentFactory.createPayment(
      teamGateway.gateway.slug,
      Encryption.decrypt(teamGateway.gatewayData)!
    )

    await payment?.getOauthToken(teamGateway.id)

    return teamGateway
  }
}
