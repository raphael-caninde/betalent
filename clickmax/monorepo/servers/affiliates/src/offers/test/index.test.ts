import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { affiliatesDb } from '../../util/test/databases.js'

test("getAffiliationOffer - should create a offer if it doesn't exist", async () => {
  const services = createServices(affiliatesDb)
  const ownerId = randomUUID()
  const offerId = randomUUID()
  const initialAffiliationOffer = await affiliatesDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offerId)
    .executeTakeFirst()
  expect(initialAffiliationOffer).to.not.exist

  await services.affiliationOffer.getAffiliationOffer(offerId, ownerId)
  const finalAffiliationOffer = await affiliatesDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offerId)
    .executeTakeFirstOrThrow()

  expect(finalAffiliationOffer).to.exist
  expect(finalAffiliationOffer.id).toEqual(offerId)
  expect(finalAffiliationOffer.hash).to.exist
  expect(finalAffiliationOffer.commission).toEqual(10)
  expect(finalAffiliationOffer.isActive).toBeFalsy
  expect(finalAffiliationOffer.ownerId).toEqual(ownerId)
})

test('getAffiliationOffer - should return a offer if it already exists', async () => {
  const services = createServices(affiliatesDb)
  const ownerId = randomUUID()
  const offerId = randomUUID()

  const firstResponse = await services.affiliationOffer.getAffiliationOffer(offerId, ownerId)
  const secondResponse = await services.affiliationOffer.getAffiliationOffer(offerId, ownerId)
  expect(secondResponse).toStrictEqual(firstResponse)
})

test('updateAffiliationOffer - should update a offer', async () => {
  const services = createServices(affiliatesDb)
  const ownerId = randomUUID()
  const offerId = randomUUID()

  // Create Offer
  const offer = await services.affiliationOffer.getAffiliationOffer(offerId, ownerId)

  // Update Offer
  const newCommission = 20
  const newIsActive = true
  const updatedOffer = await services.affiliationOffer.updateAffiliationOffer(
    offerId,
    ownerId,
    newCommission,
    newIsActive,
  )
  expect(updatedOffer.id).toEqual(offer.id)
  expect(updatedOffer.hash).toEqual(offer.hash)
  expect(updatedOffer.ownerId).toEqual(offer.ownerId)
  expect(updatedOffer.commission).not.toEqual(offer.commission)
  expect(updatedOffer.isActive).not.toEqual(offer.isActive)
  expect(updatedOffer.commission).toEqual(newCommission)
  expect(updatedOffer.isActive).toEqual(newIsActive)
})

test('getActiveOffers - should return all active offers related to an user', async () => {
  const services = createServices(affiliatesDb)
  const ownerId = randomUUID()
  const firstOfferId = randomUUID()
  const secondOfferId = randomUUID()
  const thirdOfferId = randomUUID()

  // Create Offers
  const firstOffer = await services.affiliationOffer.getAffiliationOffer(firstOfferId, ownerId)
  await services.affiliationOffer.updateAffiliationOffer(firstOfferId, ownerId, 25, true)
  const secondOffer = await services.affiliationOffer.getAffiliationOffer(secondOfferId, ownerId)
  await services.affiliationOffer.updateAffiliationOffer(secondOfferId, ownerId, 20, true)
  // Third offer is false and should not appear on ownerOffers
  const thirdOffer = await services.affiliationOffer.getAffiliationOffer(thirdOfferId, ownerId)

  const ownerOffers = await services.affiliationOffer.getActiveOffers(ownerId)

  const offerIds = ownerOffers.map(({ offerId }) => offerId)

  expect(ownerOffers.length).toEqual(2)
  expect(ownerOffers[0]?.offerId).toEqual(secondOffer.id)
  expect(ownerOffers[0]?.hash).toEqual(secondOffer.hash)
  expect(ownerOffers[1]?.offerId).toEqual(firstOffer.id)
  expect(ownerOffers[1]?.hash).toEqual(firstOffer.hash)
  expect(offerIds).not.toContain(thirdOffer.id)
})
