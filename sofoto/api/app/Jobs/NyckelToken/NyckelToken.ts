import Redis from '@ioc:Adonis/Addons/Redis'
import Env from '@ioc:Adonis/Core/Env'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import axios from 'axios'

export default class NyckelToken implements JobContract {
  public key = 'NyckelToken'

  public options: JobsOptions = {
    removeOnComplete: 100,
  }

  public async handle() {
    const existingToken = await Redis.ttl('nyckel:token')

    if (existingToken > 60) {
      return existingToken
    }

    const clientId = Env.get('NYCKEL_CLIENT_ID')
    const clientSecret = Env.get('NYCKEL_CLIENT_SECRET')
    const baseUrl = Env.get('NYCKEL_BASE_URL')

    try {
      const response = await axios.post(
        `${baseUrl}connect/token`,
        `grant_type=client_credentials&client_id=${clientId}&client_secret=${clientSecret}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      )

      const token = response.data.access_token

      await Redis.setex('nyckel:token', 1800, token)

      return token
    } catch (error) {
      throw new Error('Nyckel auth failed')
    }
  }
}
