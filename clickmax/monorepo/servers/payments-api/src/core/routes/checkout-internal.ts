import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { tp } from '@clickmax/api-utils'
import {
  ExternalPlatform,
  InternalCheckout,
} from '@clickmax/payments-core/dist/checkout-internal/models.js'
import type { MultipartFile } from '@fastify/multipart'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { parse } from 'csv-parse'
import { Env } from '../../util/environment.js'

const EXPECTED_CSV_HEADERS = [
  'status',
  'offer_code',
  'product_id',
  'trial',
  'access_for',
  'order_hash',
  'amount',
  'installments',
  'transaction_id',
  'name',
  'email',
  'cpf',
  'cnpj',
  'ddi',
  'ddd',
  'number',
  'city',
  'state',
  'street',
  'country',
  'zip_code',
  'complement',
  'neighborhood',
  'street_number',
  'customer_id',
  'platform_id',
  'subscription_id',
  'subscription_interval',
  'cancelation',
  'method',
  'data',
]

export const InternalCheckoutRoutes = tp(async (scope) => {
  scope.post(
    '/checkout/internal',
    {
      onRequest: scope.authorize,
      schema: {
        hide: true,
        tags: ['InternalCheckout'],
        operationId: 'internalCheckout',
        body: InternalCheckout,
      },
    },
    async function (request, reply) {
      const response = await this.paymentsServices.checkoutInternal.processInternalCheckout(
        request.body,
        request.log,
      )
      if (!response) {
        throw this.httpErrors.notFound('Checkout not processed')
      }
      return reply.code(200).send(response)
    },
  )

  scope.post(
    '/checkout/internal/manual',
    {
      onRequest: scope.authorize,
      schema: {
        hide: true,
        tags: ['internalCheckoutManual'],
        operationId: 'internalCheckoutManual',
        consumes: ['multipart/form-data'],
        querystring: Type.Object({
          platform: ExternalPlatform,
          ownerId: Type.Optional(Type.String({ description: 'The owner ID of the checkout' })),
        }),
        body: Type.Object({
          webhooks: Type.Unsafe<MultipartFile>({ isFile: true }),
        }),
      },
    },
    async function (req, reply) {
      const platform = req.query.platform
      const ownerId = req.query.ownerId || Env.CLICKMAX_OWNER_ID
      const files = await req.saveRequestFiles()

      const webhooks = files.find((file) => file.fieldname === 'webhooks')

      if (!webhooks) {
        throw this.httpErrors.badRequest('No webhooks file found')
      }

      let isFirstLineExecution = true

      let currentWebhook: {
        status: string
        offer_code: string
        product_id: string
        trial: string
        access_for: string
        order_hash: string
        amount: string
        installments: string
        transaction_id: string
        name: string
        email: string
        cpf: string
        cnpj: string
        ddi: string
        ddd: string
        number: string
        city: string
        state: string
        street: string
        country: string
        zip_code: string
        complement: string
        neighborhood: string
        street_number: string
        customer_id: string
        platform_id: string
        subscription_id: string
        subscription_interval: string
        cancelation: string
        method: string
        data: string
      }

      const errors: Array<{
        error: string
        currentWebhook: typeof currentWebhook
      }> = []

      await pipeline(
        createReadStream(webhooks.filepath),
        parse({
          columns: true,
          skip_empty_lines: true,
          trim: true,
          delimiter: [','],
          relax_column_count: true,
        }),
        async (
          source: AsyncIterable<{
            status: string
            offer_code: string
            product_id: string
            trial: string
            access_for: string
            order_hash: string
            amount: string
            installments: string
            transaction_id: string
            name: string
            email: string
            cpf: string
            cnpj: string
            ddi: string
            ddd: string
            number: string
            city: string
            state: string
            street: string
            country: string
            zip_code: string
            complement: string
            neighborhood: string
            street_number: string
            customer_id: string
            platform_id: string
            subscription_id: string
            subscription_interval: string
            cancelation: string
            method: string
            data: string
          }>,
        ) => {
          for await (const webhook of source) {
            try {
              if (isFirstLineExecution) {
                isFirstLineExecution = false

                for (const header of EXPECTED_CSV_HEADERS) {
                  if (!Object.keys(webhook ?? {}).includes(header)) {
                    throw httpErrors.badRequest('Invalid CSV file. Invalid columns.')
                  }
                }
              }

              currentWebhook = webhook

              void this.dispatcher.dispatch(
                'checkout.internal.v1',
                {
                  ownerId,
                  buyer: {
                    email: webhook.email,
                    document: webhook.cpf || webhook.cnpj || '00000000000',
                    code: webhook.customer_id !== '' ? webhook.customer_id : platform,
                    name: webhook.name,
                    telephone: {
                      countryCode: webhook.ddi,
                      areaCode: webhook.ddd,
                      number: webhook.number,
                    },
                    address: {
                      city: webhook.city,
                      state: webhook.state,
                      street: webhook.street,
                      country: webhook.country,
                      zipCode: webhook.zip_code,
                      complement: webhook.complement,
                      neighborhood: webhook.neighborhood,
                      number: webhook.street_number,
                    },
                  },
                  platformExternalId: webhook.platform_id,
                  status: webhook.status,
                  value: Number.parseInt(webhook.amount, 10),
                  product: webhook.product_id,
                  offer: webhook.offer_code,
                  order: webhook.order_hash,
                  transaction: webhook.transaction_id,
                  subscription:
                    webhook.subscription_id !== '' ? webhook.subscription_id : undefined,
                  method: webhook.method,
                  trial: webhook.trial !== '' ? Number.parseInt(webhook.trial, 10) : undefined,
                  accessFor:
                    webhook.access_for !== '' ? Number.parseInt(webhook.access_for, 10) : undefined,
                  installments:
                    webhook.installments !== ''
                      ? Number.parseInt(webhook.installments, 10)
                      : undefined,
                  subscriptionInterval:
                    webhook.subscription_interval !== ''
                      ? Number.parseInt(webhook.subscription_interval, 10)
                      : undefined,
                  canceledAt: webhook.cancelation !== '' ? webhook.cancelation : undefined,
                  createdAt: webhook.data,
                  platform,
                },
                {
                  logger: req.log,
                },
              )
            } catch (error) {
              this.log.error({ error, currentWebhook }, 'Error processing webhook')
              errors.push({
                error: error instanceof Error ? error.message : String(error),
                currentWebhook,
              })
            }
          }
        },
      )
      return reply.code(200).send({ success: !errors.length, errors })
    },
  )
})
