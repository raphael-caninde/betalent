import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'

import { WhatsAppTokenType } from 'App/JobsTypes/JobsTypes'
import Client from 'App/Models/Client'
import Evolution from 'App/Services/EvolutionWhatsApp/Evolution'

export default class WhatsAppTokenJob implements JobContract {
  public key = 'WhatsAppTokenJob'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: WhatsAppTokenType) {
    const {
      data: { clientId, token },
    } = job

    try {
      const client = await Client.findBy('id', clientId)

      if (!client) {
        return
      }

      const evolutionService = new Evolution()

      await evolutionService.sendToken(client, token)
    } catch (error) {
      throw error
    }
  }
}
