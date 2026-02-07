import Bull, { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import ClassClient from 'App/Models/ClassClient'
import ClassCode from 'App/Models/ClassCode'
import Client from 'App/Models/Client'
import Webhook from 'App/Models/Webhook'
import Env from '@ioc:Adonis/Core/Env'
import { DateTime } from 'luxon'
import SendRedefinition from '../SendRedefinition/SendRedefinition'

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

export default class PurchaseApproved implements JobContract {
  public key = 'WebhooksPurchaseApproved'
  public options: JobsOptions = {
    attempts: 5,
    removeOnComplete: 10000,
  }
  public async handle(job) {
    const {
      data: { webhookCode, data },
    } = job

    try {
      await Webhook.updateOrCreate(
        {
          webhookCode,
        },
        {
          data: JSON.stringify(data),
          webhook: 'purchase-approved',
          webhookCode: webhookCode,
        }
      )

      const clientExists = await Client.query().where('email', data.buyer.email).first()
      const password = Env.get('NEW_CLIENT_PASSWORD')
      const client = await Client.firstOrCreate(
        { email: data.buyer.email },
        {
          name: data.buyer.name,
          email: data.buyer.email,
          phone: data.buyer.checkout_phone,
          appFreeAccess: DateTime.now(),
          migrated: true,
          password: password,
        }
      )

      const code = String(Math.floor(100000 + Math.random() * 899999))
      const now = Date.now()

      const encryptCode = Buffer.from(
        JSON.stringify({
          date: now,
          tries: 0,
          code: code,
        })
      ).toString('base64')

      client.code = encryptCode
      await client.save()
      if (!clientExists) {
        Bull.add(new SendRedefinition().key, {
          email: client.email,
          password: password,
          name: client.name,
          sendLink: 2,
        })
      }

      await Webhook.updateOrCreate(
        {
          webhookCode,
        },
        {
          data: data.purchase.offer.code,
          webhook: 'purchase-approved',
          webhookCode: webhookCode,
        }
      )

      const classData = await ClassCode.query().whereLike('code', `%${data.purchase.offer.code}%`)

      const codes: Array<{ codes: Array<string>; classId: number; type: string; id: number }> = []

      classData.map((class_) => {
        codes.push({
          codes: class_.code.split(','),
          classId: class_.classId,
          type: class_.type,
          id: class_.id,
        })
      })

      const purchasedClass = codes.find((class_) => class_.codes.includes(data.purchase.offer.code))

      if (!purchasedClass) {
        await Webhook.create({
          data: JSON.stringify(`Class not found with the code: ${data.purchase.offer.code}`),
          webhook: 'purchase-approved',
          webhookCode: webhookCode,
        })
        throw new Error(`Class not found with the code: ${data.purchase.offer.code}`)
      }

      await Webhook.updateOrCreate(
        {
          webhookCode,
        },
        {
          data: data.purchase.offer.code + ' ' + JSON.stringify(purchasedClass.classId),
          webhook: 'purchase-approved',
          webhookCode: webhookCode,
        }
      )

      const periodMap = {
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

      const hasClass = await ClassClient.query()
        .where('client_id', client.id)
        .andWhere('class_id', purchasedClass.classId)
        .first()

      let currentExpirationDate: Date | string = ''

      if (hasClass) {
        if (DateTime.fromJSDate(hasClass.expirationDate as Date) > DateTime.now()) {
          currentExpirationDate = DateTime.fromJSDate(hasClass.expirationDate as Date)
            .plus(periodMap[purchasedClass.type])
            .toJSDate()
        } else {
          currentExpirationDate = DateTime.now().plus(periodMap[purchasedClass.type]).toJSDate()
        }
      }

      await ClassClient.updateOrCreate(
        {
          classId: purchasedClass!.classId,
          clientId: client.id,
        },
        {
          isRefunded: false,
          isCanceled: false,
          codeId: purchasedClass.id,
          cancellationReason: null,
          isLifetime: purchasedClass.type === 'LIFETIME',
          expirationDate: hasClass
            ? currentExpirationDate
            : DateTime.now().plus(periodMap[purchasedClass.type]).toJSDate(),
        }
      )

      return 'Client created successfully'
    } catch (err) {
      await Webhook.create({
        data: JSON.stringify(err),
        webhook: 'purchase-approved',
        webhookCode: webhookCode,
      })
      throw new Error(err)
    }
  }
}
