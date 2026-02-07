import { randomUUID } from 'node:crypto'
import { text } from 'node:stream/consumers'
import { beforeAll, describe, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let transactionGenerator: typeof mocks.transactionGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  transactionGenerator = mocks.transactionGenerator
})

describe('generateSalesCsvStream', () => {
  test('should generate csv even with commas in values', async () => {
    const services = (await testSetup('should generate csv even with commas in values')).services

    const BuyerName = 'Paulo, Santana, Com, Vírgula fim'

    const NUMBER_OF_BUYERS = 10
    const {
      buyers,
      gatewayBuyerCards,
      gatewayBuyers,
      offers: [offer],
      sellers: [seller],
      gatewaySellers: [gatewaySeller],
    } = await mockBaseGenerator({
      gateway: { options: { id: seedIoPayGatewayId } },
      gatewayBuyerCard: { generate: true },
      buyer: { number: NUMBER_OF_BUYERS, options: { firstName: BuyerName } },
    })

    for await (const buyer of buyers) {
      const gatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer.id)
      const gatewayBuyerCard = gatewayBuyerCards[buyer.id]![0]
      const refunded = !!(Math.random() > 0.7)

      const transactionPayload = await transactionGenerator(
        offer!.id,
        gatewaySeller!.id,
        gatewayBuyer!.id,
        gatewayBuyerCard!.id,
        null,
        {
          externalId: randomUUID(),
          status: refunded ? 'refunded' : 'paid',
          amount: offer!.originalPrice,
          type: 'credit',
          installments: 1,
          details: {
            installments: 1,
          },
          orderBumpIds: [],
        },
      )

      const transactionHistoriesPayload = [
        {
          transactionId: transactionPayload.id,
          status: 'pending',
        },
        {
          transactionId: transactionPayload.id,
          status: 'paid',
        },
      ]

      if (refunded) {
        transactionHistoriesPayload.push({
          transactionId: transactionPayload.id,
          status: 'refunded',
        })
      }

      await paymentsDb
        .insertInto('TransactionHistories')
        .values(transactionHistoriesPayload)
        .execute()
    }

    const result = await text(services.transaction.generateTransactionsMySalesCsv(seller!.id, {}))
    const [header, ...lines] = result.split('\n')
    expect(header).toContain(
      [
        'codigo',
        'oferta',
        'nomeDoComprador',
        'emailDoComprador',
        'telefoneDoComprador',
        'documentoDoComprador',
        'cidade',
        'estado',
        'pais',
        'endereco',
        'data',
        'ofertaRecorrente',
        'valorDeVenda',
        'comissao',
        'metodoDePagamento',
        'status',
        'utmSource',
        'utmMedium',
        'utmCampaign',
        'utmContent',
        'utmTerm',
        'gateway',
      ].join(','),
    )
    expect(lines.length).toBe(NUMBER_OF_BUYERS + 1)

    lines.pop()
    for (const row of lines) {
      const columns = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
      expect(row.includes(`"${BuyerName}`)).toBeTruthy()
      expect(columns[2]?.includes(BuyerName)).toBeTruthy()
    }
  })
})
