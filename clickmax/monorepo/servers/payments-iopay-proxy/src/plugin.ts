import { randomUUID } from 'node:crypto'
import { corsPlugin, tp } from '@clickmax/api-utils'
import FastifyRateLimite from '@fastify/rate-limit'
import FastifyRedis from '@fastify/redis'
import FastifySensible from '@fastify/sensible'
import { addMinutes } from 'date-fns'
import { IoPay } from './iopay.js'
import { Env } from './util/environment.js'

export const paymentsBackendPlugin = tp(async (app) => {
  await app.register(FastifyRateLimite, {
    max: 100,
    timeWindow: '1 minute',
  })

  await app.register(FastifySensible)

  await app.register(corsPlugin, Env)

  await app.register(FastifyRedis, {
    url: Env.CLICKMAX_REDIS_URL,
  })

  app.addHook('preHandler', async (req, reply) => {
    const iopay = await IoPay.createConnection(
      'id',
      'iopay',
      'https://sandbox.api.iopay.com.br/api',
    )

    const payload = {
      method: req.method,
      headers: {
        accept: req.headers.accept!,
        'Content-Type': req.headers['content-type']!,
        authorization: req.headers.authorization!,
      },
      body: JSON.stringify(req.body),
    }

    req.log.debug(
      {
        ...payload,
        body: req.body,
        url: `https://sandbox.api.iopay.com.br${req.url}`,
      },
      'IOPay request',
    )

    if (
      req.url.includes('/api/v1/transaction/new/') &&
      (req.body as { payment_type: 'credit' | 'pix' | 'boleto' }).payment_type === 'credit' &&
      Env.TEST_CARD_REFUSED_ERROR_MAKE_TRANSACTION
    ) {
      const id = req.url.split('/').pop()
      return reply.code(200).send({
        success: {
          id,
          status: 'failed',
          payment_type: 'credit',
        },
      })
    }

    if (
      req.url.includes('/api/v1/transaction/new/') &&
      (req.body as { payment_type: 'credit' | 'pix' | 'boleto' }).payment_type === 'pix'
    ) {
      const id = req.url.split('/').pop()

      return reply.code(200).send({
        success: {
          id,
          status: 'paid',
          payment_type: 'pix',
          pix_qrcode_url: 'http://api.iopay.com.br/api/pix/qrcode/af381db5a1c84d0d989d2281d4a20b0f',
          payment_method: {
            qr_code: {
              emv: '00020101021226850014br.gov.bcb.pix2563qrcode.zoop.com.br/dynamic/fd6e823a-3110-4505-ba0d-44c85a254d245204000053039865802BR5925Zoop Tecnologia e Inst...6009Sao Paulo610901227-20062070503***6304B1E8',
            },
            expiration_date: addMinutes(new Date(), 5).toISOString(),
          },
        },
      })
    }

    if (req.url.includes('/api/v1/recurrence/invoice/id/')) {
      const invoiceId = req.url.split('/').pop()

      const transactionId = await req.server.redis.get(invoiceId!)

      return reply.code(200).send({
        id: invoiceId,
        status: 'paid',
        transactions: [
          {
            id_transaction: transactionId,
          },
        ],
      })
    }

    if (req.url.includes('/api/v1/card/tokenize/token')) {
      if (Env.CLICKMAX_ENV === 'development' && Env.TEST_CARD_REFUSED_ERROR_TOKENIZE)
        return reply.code(402).send({
          data_error: {
            code: 'TK-0008',
            message: 'Zero dollar validation fail',
            error: {
              credit: {
                status: 'Validation failed',
                message: 'Response error: Zero dollar transaction denied. code: 175',
                acquirer: 'rede',
                'brand-details': {
                  name: 'Mastercard',
                  returnCode: 'NA',
                  returnMessage: 'Transaction declined at Rede. Aqui',
                },
              },
            },
            extra_data: {
              id: '184cdec6-6e23-4530-855a-a02dd9071204',
              metadata: [],
            },
          },
        })

      const body = req.body as {
        customer: {
          first_name: string
          last_name: string
          email: string
          document: string
        }
        holder_name: string
        expiration_month: number
        expiration_year: number
        card_number: string
        security_code: string
        holder_document: string
        subscription_use: boolean
      }

      if (body.subscription_use) {
        const customerId = await iopay.createCustomer({
          firstName: body.customer.first_name,
          lastName: body.customer.last_name,
          email: body.customer.email,
          document: body.customer.document,
          address: {
            city: 'São Paulo',
            state: 'SP',
          },
          phone: undefined,
        })

        const tokenizeCardResponse = await fetch(
          'https://sandbox.api.iopay.com.br/api/v1/card/tokenize/token',
          {
            method: 'POST',
            headers: payload.headers,
            body: JSON.stringify({
              holder_name: body.holder_name,
              expiration_month: body.expiration_month,
              expiration_year: body.expiration_year - 2000,
              card_number: body.card_number,
              security_code: body.security_code,
            }),
          },
        )

        if (tokenizeCardResponse.ok) {
          const responseJson = (await tokenizeCardResponse.json()) as {
            id: string
            resource: string
            used: boolean
            type: string
            card: {
              id: string
              resource: string
              card_brand: string
              first4_digits: string
              expiration_month: string
              expiration_year: string
              holder_name: string
              created_at: string
              updated_at: string
              last4_digits: string
            }
            created_at: string
            updated_at: string
          }

          const { id: cardId } = await iopay.createCard({
            customerId,
            token: responseJson.id,
          })

          return reply.code(200).send({
            card: {
              id: responseJson.id,
              brand: responseJson.card.card_brand,
              bin: '12345678',
              last_four_digits: responseJson.card.last4_digits,
              type: 'multiple',
              issuer: {
                code: '323',
                name: 'MERCADO PAGO',
              },
              expiry_month: +responseJson.card.expiration_month,
              expiry_year: 2000 + +responseJson.card.expiration_year,
              holder_name: responseJson.card.holder_name,
              holder_document: body.holder_document,
              fingerprint: '6c8fce5cce6904ff8e44732b7463a2b150dee0a39eef158e710f49778adaad81',
              active: true,
              tokens: {
                id_customer: customerId,
                id_card: cardId,
              },
              zero_dollar_validation: {
                credit: {
                  status: 'Valid',
                  message: '',
                  acquirer: 'rede',
                  brand_details: {
                    name: responseJson.card.card_brand,
                    returnCode: '85',
                    returnMessage:
                      'No reason to decline a request for address verification or CVV2 verification or credit voucher or merchandise return',
                    brandTid: '584300264268022',
                  },
                },
              },
            },
          })
        }

        try {
          return reply.code(tokenizeCardResponse.status).send(await tokenizeCardResponse.json())
        } catch (_error) {}
      }
    }

    if (req.url.includes('/api/v1/sellers/update')) {
      const id = req.url.split('/').pop()
      const type = req.url.split('/').slice(-2, -1)[0] === 'individuals' ? 'individual' : 'company'

      if (type === 'individual') {
        const {
          first_name,
          last_name,
          email,
          phone_number,
          mcc,
          birthdate,
          address,
          statement_descriptor,
        } = req.body as any
        return reply.code(200).send({
          io_seller_id: id,
          type,
          first_name,
          last_name,
          email,
          phone_number,
          mcc,
          birthdate,
          address_line1: address.line1,
          address_line2: address.line2,
          address_line3: address.line3,
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
          zip_code: address.zip_code,
          country_code: address.country_code,
          website: null,
          online_payments: 1,
          owner_tel: null,
          owner_name: null,
          owner_taxpayer_id: null,
          owner_birthdate: null,
          owner_email: null,
          plan_type: 'without_anti_fraud',
          enable_credit: 'S',
          enable_boleto: 'S',
          enable_pix: 'S',
          credit_max_installments: 12,
          statement_descriptor,
          url_notify: '',
          url_allow_from: '',
          url_logo: '',
          max_transaction_amount: 700000,
          allow_register_seller: 0,
          created_by: null,
          status: 'pending',
          created_at: '2021-11-16T17:44:14.000000Z',
          updated_at: new Date(),
        })
      }
      if (type === 'company') {
        const {
          mcc,
          statement_descriptor,
          business: { name, email, phone_number, opening_date },
          business_address,
          owner: {
            first_name,
            last_name,
            email: owner_email,
            phone_number: owner_phone_number,
            cpf,
            birthdate,
          },
        } = req.body as any
        return reply.code(200).send({
          io_seller_id: id,
          type,
          first_name: name,
          last_name: '',
          email,
          phone_number,
          mcc,
          birthdate: opening_date,
          address_line1: business_address.line1,
          address_line2: business_address.line2,
          address_line3: business_address.line3,
          neighborhood: business_address.neighborhood,
          city: business_address.city,
          state: business_address.state,
          zip_code: business_address.zip_code,
          country_code: business_address.country_code,
          website: 'https://lojateste.com.br',
          online_payments: 1,
          owner_tel: owner_phone_number,
          owner_name: `${first_name} ${last_name}`,
          owner_taxpayer_id: cpf,
          owner_birthdate: birthdate,
          owner_email: owner_email,
          plan_type: 'without_anti_fraud',
          enable_credit: 'S',
          enable_boleto: 'S',
          enable_pix: 'S',
          credit_max_installments: 12,
          statement_descriptor,
          url_notify: '',
          url_allow_from: '',
          url_logo: '',
          max_transaction_amount: 700000,
          allow_register_seller: 0,
          created_by: randomUUID(),
          status: 'pending',
          created_at: '2021-11-16T21:35:47.000000Z',
          updated_at: new Date(),
        })
      }
    }

    if (req.url.includes('/api/v1/sellers/delete')) {
      const id = req.url.split('/').slice(-2, -1)[0]
      return reply.code(200).send({
        id,
        resource: 'seller',
        type: Math.random() < 0.5 ? 'individual' : 'company',
        deleted: true,
      })
    }

    const response = await fetch(`https://sandbox.api.iopay.com.br${req.url}`, payload)
    const responseJson: any = await response.json()

    req.log.debug({ responseJson }, 'IOPay response')

    if (response.ok) {
      if (req.url === '/api/v1/recurrence/subscription') {
        const invoiceId = randomUUID()
        const body = req.body as { id_card: string; id_customer: string }

        const createTransactionInvoiceResponse = await fetch(
          `https://sandbox.api.iopay.com.br/api/v1/transaction/new/${body.id_customer}`,
          {
            method: 'POST',
            headers: payload.headers,
            body: JSON.stringify({
              id_card: body.id_card,
              io_seller_id: Env.CLICKMAX_IOPAY_SELLER_ID,
              amount: 10000,
              currency: 'BRL',
              description: 'Compra online',
              statement_descriptor: 'Compra online',
              capture: 1,
              installment_plan: {
                number_installments: '1',
              },
              payment_type: 'credit',
            }),
          },
        )

        if (createTransactionInvoiceResponse.ok) {
          const {
            success: { id: transactionId },
          } = (await createTransactionInvoiceResponse.json()) as {
            success: {
              id: string
            }
          }

          await req.server.redis.set(invoiceId, transactionId)

          void fetch('https://webhooks.clickmax.localhost/iopay', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id: invoiceId,
              id_recurrence_subscription: responseJson.id,
              status: 'paid',
              type: 'invoice.paid',
            }),
          })
        }
      }

      if (req.url.includes('/api/v1/transaction/new/')) {
        if (Env.LOCAL_SET_AUTO_PAID) {
          void fetch('https://webhooks.clickmax.localhost/iopay', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id: responseJson.success.id,
              status: 'succeeded',
              type: 'transaction.succeeded',
            }),
          })
        }
      }
    }

    return reply.code(response.status).send(responseJson)
  })
})
