import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import {
  ClientPaginateValidator,
  ClientStoreValidator,
  ClientUpdateValidator,
} from 'App/Validators/clients/ClientValidator'
import Drive from '@ioc:Adonis/Core/Drive'
import randomstring from 'randomstring'
import { DateTime } from 'luxon'
import Database from '@ioc:Adonis/Lucid/Database'

export default class ClientsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(ClientPaginateValidator)
    const offset = (page - 1) * limit

    let dataQuery = `
      SELECT clients.*, 
             IF(COUNT(client_logins.id) > 0, true, false) as isActive
      FROM clients
      LEFT JOIN client_logins ON clients.id = client_logins.client_id
    `

    let countQuery = `SELECT COUNT(*) as total FROM clients`

    const dataParams: any[] = []
    const countParams: any[] = []

    if (search) {
      const searchCondition = ` WHERE (clients.name LIKE ? OR clients.email LIKE ?)`
      dataQuery += searchCondition
      countQuery += searchCondition
      dataParams.push(`%${search}%`, `%${search}%`)
      countParams.push(`%${search}%`, `%${search}%`)
    }

    dataQuery += ` GROUP BY clients.id LIMIT ? OFFSET ?`
    dataParams.push(limit, offset)

    const [dataResult, countResult] = await Promise.all([
      Database.rawQuery(dataQuery, dataParams),
      Database.rawQuery(countQuery, countParams),
    ])

    const rawClients = dataResult[0]
    const total = countResult[0][0].total
    const lastPage = Math.ceil(total / limit)

    const clients = rawClients.map((client) => ({
      cpfCnpj: client.cpf_cnpj,
      phone: client.phone,
      whatsapp: client.whatsapp,
      imageUrl: client.image_url,
      tokenMigration: client.token_migration,
      id: client.id,
      name: client.name,
      email: client.email,
      birthdate: client.birthdate,
      interest: client.interest,
      createdAt: client.created_at,
      updatedAt: client.updated_at,
      migrated: client.migrated,
      meta: {
        isActive: client.isActive,
      },
    }))

    const responseData = {
      meta: {
        total: parseInt(total),
        perPage: limit,
        currentPage: page,
        lastPage: lastPage,
        firstPage: 1,
        firstPageUrl: '/?page=1',
        lastPageUrl: `/?page=${lastPage}`,
        nextPageUrl: page < lastPage ? `/?page=${page + 1}` : null,
        previousPageUrl: page > 1 ? `/?page=${page - 1}` : null,
      },
      data: clients,
    }

    return response.ok(responseData)
  }

  public async store({ request, response }: HttpContextContract) {
    try {
      const { image, city, state, district, classes, cep, address, number, interest, ...payload } =
        await request.validate(ClientStoreValidator)
      let imageName = randomstring.generate() + '.png'
      if (image) {
        await image.moveToDisk('', { name: imageName }, 's3')

        imageName = (await Drive.use('s3').exists(imageName))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
          : ''
      }
      const client = await Client.create({
        imageUrl: image ? imageName : '',
        migrated: true,
        interest,
        ...payload,
      })
      await client
        .related('clientAddress')
        .updateOrCreate(
          { clientId: client.id },
          { city, uf: state, district, cep, street: address, number }
        )

      if (classes) {
        const classesToCreate = classes.map((class_) => {
          return { classId: class_, expirationDate: DateTime.now().toISODate()!, isRefunded: false }
        })

        await client.related('clientClasses').createMany(classesToCreate)
      }
      return response.ok(client)
    } catch (err) {
      return response.abort(err)
    }
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const client = await Client.query()
      .select('clients.*', Database.raw('IF(COUNT(client_logins.id) > 0, true, false) as isActive'))
      .leftJoin('client_logins', 'clients.id', '=', 'client_logins.client_id')
      .preload('clientClasses', (builder) => builder.preload('class').preload('code'))
      .preload('clientAddress')
      .where('clients.id', id)
      .firstOrNotFound()

    return response.ok(client)
  }

  public async update({ request, response }: HttpContextContract) {
    const { image, city, state, district, classes, cep, address, number, password, ...payload } =
      await request.validate(ClientUpdateValidator)
    const { id } = request.params()

    const client = await Client.query().preload('classes').where('id', id).firstOrNotFound()
    let imageName = `${randomstring.generate()}.png`

    if (image) {
      if (client.imageUrl) {
        await Drive.use('s3').delete(client.imageUrl)
      }
      await image.moveToDisk('', { name: imageName }, 's3')

      imageName = (await Drive.use('s3').exists(imageName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
        : ''
    }
    await client
      .merge({
        imageUrl: image ? imageName : '',
        password: password || client.password,
        ...payload,
      })
      .save()

    await client
      .related('clientAddress')
      .updateOrCreate(
        { clientId: client.id },
        { city, uf: state, district, cep, street: address, number }
      )

    const classesToCreate: Array<{
      classId: number
      expirationDate: string
      isRefunded: boolean
    }> = []
    if (classes) {
      classes.forEach((class_) => {
        if (!client.classes?.filter((oldclass) => oldclass.id === class_)?.length) {
          classesToCreate.push({
            classId: class_,
            expirationDate: DateTime.now().toISODate()!,
            isRefunded: false,
          })
        }
      })

      await client.related('clientClasses').createMany(classesToCreate)
      await client.load('classes')
    }
    return response.ok(client)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const client = await Client.query().where('id', id).firstOrNotFound()

    if (client.imageUrl) {
      await Drive.use('s3').delete(client.imageUrl)
    }

    await client.delete()
    return response.noContent()
  }
}
