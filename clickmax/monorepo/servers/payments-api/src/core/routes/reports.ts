import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { tp } from '@clickmax/api-utils'
import { Uuid } from '@clickmax/models/base'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import { GetReportsResponse, GetTransactionsResponse } from '@clickmax/payments-core'
import type { FastifyQueues } from '@clickmax/queues'
import type { MultipartFile } from '@fastify/multipart'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { parse } from 'csv-parse'
import type { FastifyInstance } from 'fastify'
import { convertToCSV } from '../../util/convertToCSV.js'
import { Env } from '../../util/environment.js'

export const ReportRoutes = tp(async (scope) => {
  scope.get(
    '/reports/subscriptions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Reports'],
        operationId: 'getReportsSubscriptions',
        querystring: Type.Object({
          ids: Type.Optional(Type.Array(Uuid)),
          startDate: Type.Optional(Type.String()),
          endDate: Type.Optional(Type.String()),
        }),
        response: {
          '2xx': GetReportsResponse,
        },
      },
    },
    async function (request) {
      const ids = request.query.ids || []
      const startDate = request.query.startDate || undefined
      const endDate = request.query.endDate || undefined
      return this.paymentsServices.reports.getReportsSubscription(ids, startDate, endDate)
    },
  )

  scope.get(
    '/reports/transactions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Reports'],
        operationId: 'getReportsTransactions',
        querystring: Type.Object({
          ids: Type.Optional(Type.Array(Uuid)),
          startDate: Type.Optional(Type.String()),
          endDate: Type.Optional(Type.String()),
        }),
        response: {
          '2xx': GetTransactionsResponse,
        },
      },
    },
    async function (request) {
      const ids = request.query.ids || undefined
      const startDate = request.query.startDate || undefined
      const endDate = request.query.endDate || undefined
      return this.paymentsServices.reports.getReportsTransactions(ids, startDate, endDate)
    },
  )

  scope.get(
    '/reports/subscriptions/csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Reports'],
        operationId: 'getReportsSubscriptionsCsv',
        querystring: Type.Object({
          ids: Type.Optional(Type.Array(Uuid)),
          startDate: Type.Optional(Type.String()),
          endDate: Type.Optional(Type.String()),
        }),
      },
    },
    async function (request, reply) {
      const ids = request.query.ids || []
      const startDate = request.query.startDate || undefined
      const endDate = request.query.endDate || undefined
      const data = await this.paymentsServices.reports.getReportsSubscription(
        ids,
        startDate,
        endDate,
      )

      const csvData = convertToCSV(data)
      return reply.type('text/csv').send(csvData)
    },
  )

  scope.get(
    '/reports/transactions/csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Reports'],
        operationId: 'getReportsTransactionsCsv',
        querystring: Type.Object({
          ids: Type.Optional(Type.Array(Uuid)),
          startDate: Type.Optional(Type.String()),
          endDate: Type.Optional(Type.String()),
        }),
      },
    },
    async function (request, reply) {
      const ids = request.query.ids || undefined
      const startDate = request.query.startDate || undefined
      const endDate = request.query.endDate || undefined
      const data = await this.paymentsServices.reports.getReportsTransactions(
        ids,
        startDate,
        endDate,
      )

      const csvData = convertToCSV(data)
      return reply.type('text/csv').send(csvData)
    },
  )

  scope.post(
    '/reports/users/validate',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Reports'],
        operationId: 'validateUsers',
        consumes: ['multipart/form-data'],
        querystring: Type.Object({
          offer: Type.String(),
        }),
        body: Type.Object({
          emails: Type.Unsafe<MultipartFile>({ isFile: true }),
        }),
        response: {
          '2xx': Type.Object({
            createdEmails: Type.Array(Type.String()),
            errors: Type.Array(Type.String()),
          }),
        },
      },
    },
    async function (request) {
      const files = await request.saveRequestFiles()
      const { offer } = request.query

      const csvFile = files.find((file) => file.fieldname === 'emails')

      if (!csvFile) {
        throw this.httpErrors.badRequest('No emails file found')
      }

      let isFirstLineExecution = true
      let data: Array<Buyer> = []
      const createdEmails: Array<string> = []
      const errors: Array<string> = []

      await pipeline(
        createReadStream(csvFile.filepath),
        parse({
          columns: true,
          skip_empty_lines: true,
          trim: true,
          delimiter: [',', ';'],
        }),
        async (source: AsyncIterable<Buyer>) => {
          for await (const row of source) {
            if (isFirstLineExecution) {
              isFirstLineExecution = false

              for (const header of ['name', 'email', 'document', 'telephone']) {
                if (!Object.keys(row ?? {}).includes(header)) {
                  throw httpErrors.badRequest(
                    'Invalid CSV file. Invalid columns. Expected: name, email, document, telephone',
                  )
                }
              }
            }

            data.push({
              name: row.name.trim(),
              email: row.email.trim().toLocaleLowerCase(),
              document: row.document,
              telephone: row.telephone,
            })

            if (data.length >= 100) {
              const response = await addToQueue(
                data,
                offer,
                request.server.paymentsDb,
                request.server.queues.plan,
                request.log,
              )
              data = []

              createdEmails.push(...response.createdEmails)
              errors.push(...response.errors)
            }
          }

          if (data.length) {
            const response = await addToQueue(
              data,
              offer,
              request.server.paymentsDb,
              request.server.queues.plan,
              request.log,
            )

            createdEmails.push(...response.createdEmails)
            errors.push(...response.errors)
          }
        },
      )

      return { createdEmails, errors }
    },
  )
})

type Buyer = { name: string; email: string; document: string; telephone: string }

async function addToQueue(
  data: Array<Buyer>,
  offer: string,
  paymentsDb: PaymentsKyselyDb,
  planQueue: FastifyQueues['plan'],
  logger: FastifyInstance['log'],
) {
  const results = await paymentsDb
    .selectFrom('Buyers')
    .select((eb) => eb.fn('lower', [eb.ref('email')]).as('email'))
    .where(
      (eb) => eb.fn('lower', [eb.ref('email')]),
      'in',
      data.map((row) => row.email),
    )
    .execute()

  const createdEmails: Array<string> = []
  const errors: Array<string> = []

  for await (const buyer of data) {
    if (results.some(({ email }) => email === buyer.email)) {
      continue
    }

    try {
      const document = buyer.document ? buyer.document.replace(/\D/g, '') : undefined
      const number = buyer.telephone.replace(/\D/g, '')

      planQueue.add(
        'tictoSubscription',
        {
          ownerId: Env.CLICKMAX_OWNER_ID,
          buyer: {
            email: buyer.email,
            document,
            code: 'ticto',
            name: buyer.name,
            telephone: {
              countryCode: number.startsWith('55') ? '55' : undefined,
              areaCode: number.startsWith('55') ? number.slice(2, 4) : undefined,
              number: number.startsWith('55') ? number.slice(4) : undefined,
            },
          },
          status: 'trial_started',
          value: 0,
          product: '65064',
          offer: offer,
          order: 'ticto',
          transaction: 'ticto',
          method: 'credit_card',
        },
        {
          removeOnComplete: 250000,
        },
      )

      createdEmails.push(buyer.email)
    } catch (error) {
      logger.error(error)
      errors.push(buyer.email)
    }
  }

  return { createdEmails, errors }
}
