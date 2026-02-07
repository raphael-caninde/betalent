import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import { schema } from '@ioc:Adonis/Core/Validator'
import Address from 'App/Models/Address'
import { ModelObject } from '@ioc:Adonis/Lucid/Orm'
import Crypto from 'crypto'
import Hash from '@ioc:Adonis/Core/Hash'
import Drive from '@ioc:Adonis/Core/Drive'
import { ClientEditValidator } from 'App/Validators/clients/ClientValidator'
import { hasClientPaidClasses, hasExpired } from 'App/Repositories/Client/ClientRepository'

export default class ClientsController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const client: Client | null = await Client.query()
      .where('id', user.id)
      .preload('clientAddress')
      .preload('classes')
      .first()

    const classes = await client
      ?.related('classes')
      .query()
      .pivotColumns(['expiration_date', 'is_lifetime'])

    const conditions: boolean[] = []

    classes?.forEach((item) => {
      conditions.push(item.isPaid && item.$extras.pivot_expiration_date > new Date())
    })

    const clientJSON: ModelObject | undefined = client?.serialize()
    if (clientJSON) {
      clientJSON['is_paid'] = conditions.includes(true)
    }

    return response.ok(clientJSON)
  }

  public async show({ response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { imageUrl, name } = user

    const hasPaidClasses = await hasClientPaidClasses(user)

    const isExpired = !hasPaidClasses && user.appFreeAccess ? hasExpired(user.appFreeAccess) : true

    return response.ok({
      name,
      imageUrl,
      isPremium: hasPaidClasses || !isExpired,
    })
  }

  public async edit({ request, response, auth }: HttpContextContract) {
    try {
      const user = auth.user as Client
      let { name, birthdate, phone, whatsapp, cep, street, number, district, city, uf } =
        await request.validate(ClientEditValidator)

      const phoneFormatted: string | null = phone ? phone.replace(/\D/g, '') : null

      const whatsappFormatted: string | null = whatsapp ? whatsapp?.replace(/\D/g, '') : null

      const cepFormatted: string | null = cep ? cep?.replace(/\D/g, '') : null

      const client: Client = await Client.findByOrFail('id', user.id)
      await Address.updateOrCreate(
        { clientId: user.id },
        {
          cep: cepFormatted,
          street: street,
          number: number,
          district: district,
          city: city,
          uf: uf,
        }
      )

      await client
        .merge({
          name: name,
          birthdate: birthdate,
          phone: phoneFormatted,
          whatsapp: whatsappFormatted,
        })
        .save()

      const clientJSON: ModelObject[] = (
        await Client.query().where('id', user.id).preload('clientRanking').preload('clientAddress')
      ).map((client) => client.serialize())

      return response.ok({ clientJSON })
    } catch (err: any) {
      return response.badRequest(err.messages ?? err)
    }
  }

  public async imageUpdate({ request, response, auth }: HttpContextContract) {
    try {
      const user = auth.user as Client

      const image = await request.validate({
        schema: schema.create({
          photo: schema.file.optional(),
        }),
      })

      const client: Client = await Client.findByOrFail('id', user.id)

      const imageName: string | null = `client_image_${user.id}.${image.photo?.extname}`

      await image.photo?.moveToDisk('', { name: imageName }, 's3')

      const imageURL = (await Drive.use('s3').exists(imageName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
        : undefined

      await client
        .merge({
          imageUrl: imageURL,
        })
        .save()

      const clientJSON: ModelObject[] = (
        await Client.query().where('id', user.id).preload('clientRanking').preload('clientAddress')
      ).map((client) => client.serialize())

      return response.ok({ clientJSON })
    } catch (err: any) {
      const error = JSON.stringify(err)
      switch (true) {
        case error.includes('file validation failed'):
          return response.badRequest({ message: 'Arquivo inválido' })
        default:
          return response.badRequest(error)
      }
    }
  }

  public async passwordUpdate({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    let payload: { oldPassword: string; password: string }

    const passChange = schema.create({
      oldPassword: schema.string({}),
      password: schema.string({}),
    })

    payload = await request.validate({ schema: passChange })

    const client: Client | null = await Client.query()
      .where('id', user.id)
      .select('id', 'app_free_access', 'password')
      .first()

    if (client) {
      let encryptedPass: boolean = false
      let legacyEncryptPass: string = ''
      try {
        encryptedPass = await Hash.verify(client.password, payload.oldPassword)
      } catch {
        const md5Pass: string = Crypto.createHash('md5').update(payload.oldPassword).digest('hex')
        legacyEncryptPass = Crypto.createHash('sha1').update(md5Pass).digest('hex')
      }

      if (encryptedPass || legacyEncryptPass === client.password) {
        const client: Client = await Client.findByOrFail('id', user.id)

        await client.merge({ password: payload.password, code: null }).save()

        return response.ok({})
      }
      return response.abort({ message: 'Senha incorreta!' }, 401)
    }
  }
}
