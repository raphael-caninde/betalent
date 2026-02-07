import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  generateAffiliatedProductsMocks,
  generateAffiliationsMocks,
  generateEventMocks,
  generateMocks,
} from '../../util/test/mocks.js'

test('List affiliations', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerId, dto } = await generateMocks()
  await services.affiliation.createAffiliations(ownerId, dto)
  const affiliations = await services.affiliation.getAffiliations(ownerId)

  for (const [i, affiliation] of affiliations.entries()) {
    expect(affiliation.id).exist
    expect(affiliation.email).toBe(dto.affiliationsPayload[i]!.email)
    expect(affiliation.commission).toBe(dto.affiliationsPayload[i]!.commission)
    expect(affiliation.status).exist
    expect(affiliation.ownerId).toBe(ownerId)
    expect(affiliation.offerId).toBe(dto.offerId)
    expect(Object.keys(affiliation)).include('affiliateId')
    expect(Object.keys(affiliation)).include('firstName')
    expect(Object.keys(affiliation)).include('lastName')
    expect(affiliation.hash).exist
    expect(affiliation.productName).exist
    expect(affiliation.totalSales).exist
    expect(affiliation.offerHash).exist
  }
})
test('Create affiliations', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerId, dto } = await generateMocks()
  const affiliations = await services.affiliation.createAffiliations(ownerId, dto)
  for (const [i, affiliation] of affiliations.entries()) {
    expect(affiliation.id).exist
    expect(affiliation.hash).exist
    expect(affiliation.status).exist
    expect(affiliation.email).toBe(dto.affiliationsPayload[i]!.email)
    expect(affiliation.commission).toBe(dto.affiliationsPayload[i]!.commission)
    switch (i) {
      case 0:
        expect(affiliation.status).toBe('active')
        break
      case 1:
        expect(affiliation.status).toBe('pending_seller')
        break
      case 2:
        expect(affiliation.status).toBe('pending_registration')
        break
      default:
        break
    }
  }
})

test('Update commission', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerId, dto } = await generateMocks()

  const [affiliation] = await services.affiliation.createAffiliations(ownerId, dto)
  const initialCommission = affiliation?.commission

  await services.affiliation.updateCommission(affiliation!.id, {
    commission: initialCommission! + 10,
  })

  const updatedAffiliations = await services.affiliation.getAffiliations(ownerId)
  const updatedAffiliation = updatedAffiliations.find((item) => item.id === affiliation!.id)
  const finalCommission = updatedAffiliation?.commission

  expect(finalCommission).toBe(initialCommission! + 10)
  expect(finalCommission).not.toBe(initialCommission!)
})

test('Get affiliated products', async () => {
  const { ownerId, affiliateId, products, offers, affiliationsPayload, email } =
    await generateAffiliatedProductsMocks()
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)

  await Promise.all(
    offers.map((offer, index) => {
      return services.affiliation.createAffiliations(ownerId, {
        offerId: offer.id,
        affiliationsPayload: [affiliationsPayload[index]!],
      })
    }),
  )
  const affiliationsQuery = affiliatesDb
    .selectFrom('Affiliations')
    .select(['id'])
    .where((affiliation) =>
      affiliation.or([affiliation('Affiliations.offerId', '=', Env.OUTSIDER_OFFER_ID)]),
    )
  const affiliationsFirstQuery = await affiliationsQuery.execute()
  expect(affiliationsFirstQuery.length).toEqual(0)

  const affiliatedProducts = await services.affiliation.getAffiliatedProducts(affiliateId, email)

  const affiliationsSecondQuery = await affiliationsQuery.execute()
  expect(affiliationsSecondQuery.length).toEqual(1)

  expect(affiliatedProducts).to.exist
  expect(affiliatedProducts.length).toEqual(products.length)
  expect(affiliatedProducts[0]?.productName).toBe('Outsider')
  for (const [i, offer] of offers.entries()) {
    expect(!!affiliatedProducts.find((item) => item.productName === offer.name)).toBe(true)
    expect(affiliatedProducts[i]!.status).to.exist
    expect(affiliatedProducts[i]!.totalSales).to.exist
    expect(affiliatedProducts[i]!.hash).to.exist
    expect(affiliatedProducts[i]!.offerHash).to.exist
    expect(affiliatedProducts[i]!.originalOfferStatus).to.exist
  }
})

test('Register affiliate', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { affiliateId, affiliateOffer, email } = await generateAffiliationsMocks()

  const registerAffiliate = await services.affiliation.registerAffiliation(
    affiliateId,
    affiliateOffer.hash!,
    email,
  )
  expect(registerAffiliate).toBe(true)

  const registeredAffiliate = await affiliatesDb
    .selectFrom('Affiliations')
    .selectAll()
    .where('hash', '=', affiliateOffer.hash)
    .executeTakeFirst()

  expect(registeredAffiliate).to.exist
  expect(registeredAffiliate!.affiliateId).toEqual(affiliateId)
  expect(registeredAffiliate!.commission).toEqual(affiliateOffer.commission)
  expect(registeredAffiliate!.email).toEqual(email)
  expect(registeredAffiliate!.ownerId).toEqual(affiliateOffer.ownerId)
  expect(registeredAffiliate!.status).toEqual('active')
})

test('Update status via event', async () => {
  const eventData = await generateEventMocks()
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const initialAffiliation = await affiliatesDb
    .selectFrom('Affiliations')
    .select('Affiliations.status')
    .where('affiliateId', '=', eventData.id)
    .executeTakeFirst()

  expect(initialAffiliation).to.exist
  expect(initialAffiliation!.status).toBe('pending_seller')

  await services.affiliation.updateStatus(eventData.id, 'active')

  const finalAffiliation = await affiliatesDb
    .selectFrom('Affiliations')
    .select('Affiliations.status')
    .where('affiliateId', '=', eventData.id)
    .executeTakeFirst()

  expect(finalAffiliation).to.exist
  expect(finalAffiliation!.status).toBe('active')
})

test('Delete affiliation', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerId, dto } = await generateMocks()
  const affiliations = await services.affiliation.createAffiliations(ownerId, dto)

  const affiliation = await affiliatesDb
    .selectFrom('Affiliations')
    .select(['id', 'status'])
    .where('Affiliations.id', '=', affiliations[0]!.id)
    .executeTakeFirst()
  expect(affiliation).to.exist
  expect(affiliation?.status).toBe('active')

  await services.affiliation.deleteAffiliation(affiliations[0]!.id, ownerId)

  const result = await affiliatesDb
    .selectFrom('Affiliations')
    .select(['id', 'status'])
    .where('Affiliations.id', '=', affiliations[0]!.id)
    .executeTakeFirst()
  expect(result?.status).toBe('blocked')
})

test('it should throw an error if try to delete an already deleted affiliation', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerId, dto } = await generateMocks()
  const affiliations = await services.affiliation.createAffiliations(ownerId, dto)
  await services.affiliation.deleteAffiliation(affiliations[0]!.id, ownerId)
  await expect(
    services.affiliation.deleteAffiliation(affiliations[0]!.id, ownerId),
  ).rejects.toThrowError(`Affiliation with ID ${affiliations[0]!.id} not found or already deleted`)
})
