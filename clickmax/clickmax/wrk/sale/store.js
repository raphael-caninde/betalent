import { randomUUID } from 'node:crypto'
import { validate as validateUUID } from 'uuid'

export const cluster = false

export default ({ Query, queues, productsDb }) => {
  return async function({
    data: {
      ownerId,
      product,
      productName = '',
      value,
      email,
      clientName,
      clientPhone,
      source = '',
      leadId,
      utmSource = '',
      utmMedium = '',
      utmCampaign = '',
      utmTerm = '',
      utmContent = '',
    },
  }) {
    let page = null

    const findCMSource = /cm[A-Za-z0-9]{8}/
    const params = source ? source.split('|') : []
    const sourceParam = params.find(param => findCMSource.test(param))

    if (sourceParam) {
      const originalString = sourceParam.slice(2)
      const first4 = originalString.substring(0, 4)
      const last4 = originalString.substring(4)

      ;[page] = await new Query({ tableName: 'Pages' })
        .select(
          'id',
        )
        .leftJoin({ model: { tableName: 'Projects', deletedAt: 'deleted_at' } }, 'id', 'project_id')
        .where({ 'Projects.owner_id': ownerId })
        .where('id', 'like', `${first4}%${last4}`)
        .fetch()
        .run()
    }

    await new Query({ tableName: 'Sales' })
      .insert({
        id: randomUUID(),
        lead_id: leadId,
        page_id: page ? page.id : null,
        product,
        value: Math.trunc(value),
        owner_id: ownerId,
      })
      .run()

    const [firstName, lastName] = clientName.split(/(?<=^\S+)\s/)

    let offer = null
    try {
      offer = await productsDb
        .selectFrom('Offers')
        .select([
          'Offers.id',
          'Offers.originalPrice',
          'Offers.name',
          'Offers.newPrice',
        ])
        .where('id', '=', validateUUID(product) ? product : null)
        .executeTakeFirst()
    } catch (error) {
      console.error('Error fetching offer:', error)
    }

    queues.webhook.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'SALE_MADE',
        body: {
          email,
          document: '',
          firstName,
          lastName,
          phone: clientPhone,
          productId: offer ? offer.id : product,
          productName: offer ? offer.name : productName,
          price: offer ? (offer.newPrice || offer.originalPrice) : value,
          city: '',
          state: '',
          country: '',
          address: '',
          utmSource,
          utmMedium,
          utmCampaign,
          utmTerm,
          utmContent,
        },
      },
      {
        attempts: 1,
      },
    )
  }
}
