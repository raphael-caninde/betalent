import { infoprodutorGenerateSale } from './infoprodutor.js'
import { generateNotazzInvoice } from './notazz.js'

export default async(paymentsDb, productsDb, outgoing, body, headers) => {
  if (body.transactionId) {
    const transaction = await paymentsDb
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
      .select([
        'Transactions.id',
        'Transactions.status',
        'Transactions.amount',
        'Transactions.type',
        'Transactions.details',
        'Transactions.offerId',
        'Transactions.orderBumpIds',
        'Transactions.createdAt',
        'Buyers.email as buyerEmail',
        'Buyers.name as buyerName',
        'Buyers.document as buyerDocument',
        'Buyers.address as buyerAddress',
        'Buyers.telephone as buyerPhone',
        'Sellers.statementDescriptor',
        'Sellers.email as sellerEmail',
      ])
      .where('Transactions.id', '=', body.transactionId)
      .executeTakeFirstOrThrow()

    const offerIds = [transaction.offerId, ...(transaction.orderBumpIds ?? [])]

    const offers = await productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .select([
        'Offers.id',
        'Offers.name',
        'Offers.ownerId',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.limitToRefund',
      ])
      .where('Offers.id', 'in', offerIds)
      .execute()

    switch (outgoing.platform) {
      case 'notadoinfoprodutor':
        body = infoprodutorGenerateSale(offers, transaction, outgoing)
        headers = {
          ...headers,
          Authorization: outgoing.api_tokens.bearer_token,
        }
        break
      case 'notazz':
        body = generateNotazzInvoice(offers, transaction, outgoing)
        headers = {
          ...headers,
          Authorization: outgoing.api_tokens.api_key,
        }
        break
    }
    return { body, headers }
  }
}
