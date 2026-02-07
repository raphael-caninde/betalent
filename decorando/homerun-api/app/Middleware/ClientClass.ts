import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export default class ClientClass {
  public async handle({ response, auth }: HttpContextContract, next: () => Promise<void>) {
    const user = auth.user as Client
    const client = await Client.query().where('id', user.id).first()

    let classes = await client?.related('classes').query().pivotColumns(['expiration_date'])

    let conditions: boolean[] = []

    classes?.forEach((item) => {
      conditions.push(item.isPaid && item.$extras.pivot_expiration_date > new Date())
    })

    if (!conditions.includes(true)) {
      return response.status(403).send({ message: 'Forbidden' })
    }

    await next()
  }
}
