import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'
import fs from 'fs'
import { DateTime } from 'luxon'
import * as fastcsv from 'fast-csv'
import randomstring from 'randomstring'
import { ClassPaginateValidator, ClassStoreValidator } from 'App/Validators/classes/ClassValidator'
import Application from '@ioc:Adonis/Core/Application'
import Client from 'App/Models/Client'
import Drive from '@ioc:Adonis/Core/Drive'
import ClassClient from 'App/Models/ClassClient'

type CodeType = {
  code: string
  type: string
}
export default class ClassesController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search, clientId } = await request.validate(ClassPaginateValidator)

    const classes = await Class.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .if(clientId, (builder) =>
        builder.whereDoesntHave('clients', (builderClient) =>
          builderClient.where('client_id', clientId!)
        )
      )
      .paginate(page, limit)

    return response.ok(classes)
  }

  public async store({ request, response }: HttpContextContract) {
    const {
      name,
      showExpiration,
      period,
      question,
      pdf,
      isPaid,
      general,
      description,
      expirationMessage,
      codes,
      imageUrl,
    } = await request.validate(ClassStoreValidator)
    const imageName = randomstring.generate(40)
    const clientsCsv = request.file('clientsCsv')

    if (imageUrl) {
      await imageUrl.moveToDisk('', { name: imageName }, 's3')
    }

    const imageURL =
      imageUrl && (await Drive.use('s3').exists(imageName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
        : undefined

    const classe = await Class.create({
      name,
      showExpiration,
      period,
      description,
      imageUrl: imageURL,
      question,
      pdf,
      isPaid: isPaid,
      general,
      expirationMessage,
    })

    if (clientsCsv) {
      const csvName = randomstring.generate() + '.csv'

      await clientsCsv.moveToDisk('/csvs', { name: csvName }, 'local')
      fs.createReadStream(Application.publicPath('images', 'uploads', 'csvs', csvName))
        .pipe(fastcsv.parse({ headers: true }))
        .on('data', async ({ name, email, password }) => {
          const client = await Client.updateOrCreate(
            {
              email,
            },
            { name, email, password, migrated: true }
          )

          const periodPlus = {
            WEEKLY: { weeks: 1 },
            MONTHLY: { months: 1 },
            MONTHLY2: { months: 2 },
            MONTHLY3: { months: 3 },
            MONTHLY4: { months: 4 },
            MONTHLY5: { months: 5 },
            SEMIANNUAL: { months: 6 },
            MONTHLY7: { months: 7 },
            MONTHLY8: { months: 8 },
            MONTHLY9: { months: 9 },
            MONTHLY10: { months: 10 },
            MONTHLY11: { months: 11 },
            ANNUAL: { months: 12 },
            ANNUAL2: { months: 24 },
            LIFETIME: { years: 99 },
          }

          const expirationDate = isPaid
            ? DateTime.now().plus(periodPlus[period]).toISODate()
            : undefined

          await ClassClient.create({
            clientId: client.id,
            classId: classe.id,
            expirationDate: expirationDate!,
            isLifetime: period === 'LIFETIME',
          })
        })
        .on('end', () => {
          fs.rm(Application.publicPath('images', 'uploads', 'csvs', csvName), () => {
            return
          })
        })
    }

    const codesArray: Array<CodeType> = JSON.parse(codes)

    const codesAndTypes: Array<CodeType> = []

    codesArray.forEach((code: CodeType) => {
      codesAndTypes.push({
        code: code.code,
        type: code.type,
      })
    })

    await classe.related('codes').createMany(codesAndTypes)

    return response.created(classe)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const classe = await Class.query().preload('codes').where('id', id).firstOrNotFound()

    response.ok(classe)
  }

  public async update({ request, response }: HttpContextContract) {
    try {
      const { id } = request.params()
      const {
        name,
        showExpiration,
        period,
        question,
        pdf,
        isPaid,
        description,
        general,
        expirationMessage,
        codes,
        imageUrl,
      } = await request.validate(ClassStoreValidator)

      const imageName = randomstring.generate(40)
      const clientsCsv = request.file('clientsCsv')

      const classe = await Class.query().where('id', id).firstOrNotFound()

      if (imageUrl) {
        if (classe.imageUrl && (await Drive.use('s3').exists(classe.imageUrl))) {
          await Drive.use('s3').delete(classe.imageUrl)
        }

        await imageUrl.moveToDisk('', { name: imageName }, 's3')
      }

      const imageURL =
        imageUrl && (await Drive.use('s3').exists(imageName))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
          : undefined

      await classe
        .merge({
          name,
          showExpiration,
          period,
          question,
          pdf,
          imageUrl: imageURL || classe.imageUrl,
          description,
          isPaid: isPaid,
          general,
          expirationMessage,
        })
        .save()

      if (clientsCsv) {
        const csvName = randomstring.generate() + '.csv'

        await clientsCsv.moveToDisk('/csvs', { name: csvName }, 'local')
        fs.createReadStream(Application.publicPath('images', 'uploads', 'csvs', csvName))
          .pipe(fastcsv.parse({ headers: true }))
          .on('data', async ({ name, email, password }) => {
            const client = await Client.updateOrCreate(
              {
                email,
              },
              { name, email, password }
            )

            const periodPlus = {
              WEEKLY: { weeks: 1 },
              MONTHLY: { months: 1 },
              MONTHLY2: { months: 2 },
              MONTHLY3: { months: 3 },
              MONTHLY4: { months: 4 },
              MONTHLY5: { months: 5 },
              SEMIANNUAL: { months: 6 },
              MONTHLY7: { months: 7 },
              MONTHLY8: { months: 8 },
              MONTHLY9: { months: 9 },
              MONTHLY10: { months: 10 },
              MONTHLY11: { months: 11 },
              ANNUAL: { months: 12 },
              ANNUAL2: { months: 24 },
            }

            const expirationDate = isPaid
              ? DateTime.now().plus(periodPlus[period]).toISODate()
              : undefined

            await classe.related('clients').updateOrCreate(
              { clientId: client.id, classId: classe.id },
              {
                clientId: client.id,
                expirationDate: expirationDate!,
              }
            )
          })
          .on('end', () => {
            fs.rm(Application.publicPath('images', 'uploads', 'csvs', csvName), () => {
              return
            })
          })
      }

      const codesArray: Array<CodeType> = JSON.parse(codes)

      const codesAndTypes: Array<CodeType> = []

      codesArray.forEach((code: CodeType) => {
        codesAndTypes.push({
          code: code.code,
          type: code.type,
        })
      })

      await classe.related('codes').updateOrCreateMany(codesAndTypes, ['classId', 'type'])

      return response.created(classe)
    } catch (error) {
      return response.abort(error)
    }
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await Class.query().where('id', id).delete()

    return response.noContent()
  }
}
