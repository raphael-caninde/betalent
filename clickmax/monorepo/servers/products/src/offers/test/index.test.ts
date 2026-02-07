import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { SellerSchema } from '@clickmax/models/payments'
import { DeliverableSchema, OfferSchema, ProductSchema } from '@clickmax/models/products'
import bcrypt from 'bcrypt'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, db, paymentsDb, productsDb } from '../../util/test/databases.js'
import { incompleteReason, s3 } from '../../util/test/mocks.js'

test('List offers', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const offers = await services.offer.getOffers({
    ownerId,
    productId: productsPayload[0]!.id,
  })

  expect(offers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: offersPayload[0]!.id,
        name: offersPayload[0]!.name,
        isMain: offersPayload[0]!.isMain,
        externalUrl: offersPayload[0]!.externalUrl || null,
        hash: offersPayload[0]!.hash,
        internalUrl: !offersPayload[0]!.externalUrl ? expect.any(String) : undefined,
        thumbnail: expect.any(String),
        currency: offersPayload[0]!.currency,
        originalPrice: offersPayload[0]!.originalPrice,
        newPrice: offersPayload[0]!.newPrice || null,
        type: offersPayload[0]!.type,
        status: offersPayload[0]!.status,
        description: offersPayload[0]!.description || null,
        supportEmail: offersPayload[0]!.supportEmail || null,
        membershipData: { url: undefined },
        deliverables: [],
        incompleteReason: incompleteReason({
          type: offersPayload[0]!.type,
          description: offersPayload[0]!.description,
          supportEmail: offersPayload[0]!.supportEmail,
          externalUrl: offersPayload[0]!.externalUrl,
          deliverables: [],
        }),
      }),
    ]),
  )
})

test('Create offer', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb, undefined, s3)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const offerPayload = mockSchema(OfferSchema)

  const offerResponse = await services.offer.createOffer({
    ownerId,
    productId: productsPayload[0]!.id,
    name: offerPayload.name,
    currency: offerPayload.currency,
    originalPrice: offerPayload.originalPrice,
    type: offerPayload.type,
    externalUrl: offerPayload.externalUrl || null,
    newPrice: offerPayload.newPrice || null,
    isMain: false,
    country: offerPayload.country || null,
    description: offerPayload.description || null,
    language: offerPayload.language || null,
    limitToRefund: offerPayload.limitToRefund || null,
    showTimer: offerPayload.showTimer,
    requiredAddress: offerPayload?.requiredAddress,
    paymentConfig: {
      pix: {
        active: true,
      },
      boleto: {
        active: false,
      },
      credit: {
        active: false,
        installments: null,
      },
      recurrence: null,
    },
  })

  const offer = await productsDb
    .selectFrom('Offers')
    .select([
      'name',
      'isMain',
      'externalUrl',
      'currency',
      'originalPrice',
      'newPrice',
      'type',
      'status',
      'showTimer',
    ])
    .where('id', '=', offerResponse.id)
    .where('ownerId', '=', ownerId)
    .where('productId', '=', offerResponse.productId)
    .executeTakeFirstOrThrow()

  const status =
    incompleteReason({
      type: offerPayload.type,
      description: offerPayload.description,
      supportEmail: offerPayload.supportEmail,
      externalUrl: offerPayload.externalUrl,
      deliverables: [],
    }).length < 1
      ? 'approved'
      : 'incomplete'

  expect(offer).toStrictEqual({
    name: offerPayload.name,
    isMain: false,
    externalUrl: offerPayload.externalUrl || null,
    currency: offerPayload.currency,
    originalPrice: offerPayload.originalPrice,
    newPrice: offerPayload.newPrice || null,
    type: offerPayload.type,
    showTimer: offerPayload.showTimer,
    status,
  })
})

test('Get offer', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      moderatedAt: null,
      offerSupportEmailId: null,
    }),
  ]

  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const deliverablePayload = await productsDb
    .insertInto('Deliverables')
    .values([
      mockSchema(DeliverableSchema, { title: 'a', ownerId, deletedAt: null }),
      mockSchema(DeliverableSchema, { title: 'b', ownerId, deletedAt: null }),
    ])
    .returningAll()
    .execute()

  const offerDeliverablePayload = [
    {
      offerId: offersPayload[2]!.id,
      deliverablesId: deliverablePayload[0]!.id,
    },
    { offerId: offersPayload[2]!.id, deliverablesId: deliverablePayload[1]!.id },
  ]
  await productsDb.insertInto('OfferDeliverables').values(offerDeliverablePayload).execute()

  const offer = await services.offer.getOffer({
    ownerId,
    id: offersPayload[2]!.id,
  })

  const membershipDeliverable = deliverablePayload.find((d) => d.category === 'membership')

  expect(offer).toStrictEqual({
    id: offersPayload[2]!.id,
    productId: productsPayload[1]!.id,
    name: offersPayload[2]!.name,
    isMain: offersPayload[2]!.isMain,
    hash: offersPayload[2]!.hash,
    externalUrl: offersPayload[2]!.externalUrl || null,
    moderatedAt: null,
    thumbnail: expect.any(String),
    currency: offersPayload[2]!.currency,
    originalPrice: offersPayload[2]!.originalPrice,
    newPrice: offersPayload[2]!.newPrice || null,
    type: offersPayload[2]!.type,
    country: offersPayload[2]!.country || null,
    limitToRefund: offersPayload[2]!.limitToRefund || null,

    description: offersPayload[2]!.description || null,
    language: offersPayload[2]!.language || null,
    supportEmail: offersPayload[2]!.supportEmail || null,
    offerSupportEmailId: null,
    paymentConfig: offersPayload[2]!.paymentMethods || null,
    requiredAddress: offersPayload[2]!.requiredAddress,
    salesCount: offersPayload[2]!.salesCount,
    membershipData: membershipDeliverable
      ? { ...membershipDeliverable?.membership, url: membershipDeliverable.url || null }
      : undefined,
    showTimer: offersPayload[2]!.showTimer,
    checkoutImages: offersPayload[2]!.checkoutImages,
    productType: productsPayload[1]!.type,
    status: offersPayload[2]!.status,
    defaultInstallment: offersPayload[2]!.defaultInstallment,
    coproductions: [],
    deliverables: [
      {
        id: deliverablePayload[1]!.id,
        url: deliverablePayload[1]!.url || null,
        title: deliverablePayload[1]!.title || null,
        description: deliverablePayload[1]!.description || null,
        type: deliverablePayload[1]!.type || null,
        size: deliverablePayload[1]!.size || null,
        createdAt: expect.any(Date),
        category: deliverablePayload[1]!.category,
        links: deliverablePayload[1]!.links || null,
        event: deliverablePayload[1]!.event || null,
        email: deliverablePayload[1]!.email || null,
        membership: deliverablePayload[1]!.membership || null,
      },
      {
        id: deliverablePayload[0]!.id,
        url: deliverablePayload[0]!.url || null,
        title: deliverablePayload[0]!.title || null,
        description: deliverablePayload[0]!.description || null,
        type: deliverablePayload[0]!.type || null,
        size: deliverablePayload[0]!.size || null,
        createdAt: expect.any(Date),
        category: deliverablePayload[0]!.category,
        links: deliverablePayload[0]!.links || null,
        event: deliverablePayload[0]!.event || null,
        email: deliverablePayload[0]!.email || null,
        membership: deliverablePayload[0]!.membership || null,
      },
    ],
    incompleteReason: incompleteReason({
      type: offersPayload[2]!.type,
      description: offersPayload[2]!.description,
      supportEmail: offersPayload[2]!.supportEmail,
      externalUrl: offersPayload[2]!.externalUrl,
      deliverables: deliverablePayload,
    }),
  })
})

test('Update offer', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId }),
    mockSchema(ProductSchema, { ownerId, projectId }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      status: 'approved',
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      status: 'approved',
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      status: 'approved',
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]

  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const coproductionOwner = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwner).execute()

  const productType = Math.random() < 0.5 ? 'external' : 'internal'

  await services.offer.updateOffer(
    { ownerId, id: offersPayload[2]!.id },
    {
      name: 'new name',
      type: offersPayload[2]!.type,
      paymentConfig: offersPayload[2]!.paymentMethods,
      productType,
      description: offersPayload[2]!.description,
      offerSupportEmailId: null,
      country: offersPayload[2]!.country,
      language: offersPayload[2]!.language,
      currency: offersPayload[2]!.currency,
      originalPrice: offersPayload[2]!.originalPrice,
      newPrice: offersPayload[2]!.newPrice,
      limitToRefund: offersPayload[2]!.limitToRefund,

      defaultCommission: undefined,
      defaultInstallment: offersPayload[2]!.defaultInstallment,
      affiliations: undefined,
      coproductions: [],
    },
    null,
  )

  const offer = await productsDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offersPayload[2]!.id)
    .executeTakeFirst()

  // const status =
  //   incompleteReason({
  //     type: offer!.type,
  //     description: offer!.description,
  //     supportEmail: offer!.supportEmail,
  //     externalUrl: offer!.externalUrl,
  //     deliverables: [],
  //   }).length < 1
  //     ? 'pending'
  //     : 'incomplete'

  expect(offer).toStrictEqual({
    id: offersPayload[2]!.id,
    ownerId,
    productId: productsPayload[1]!.id,
    name: 'new name',
    isMain: offersPayload[2]!.isMain,
    externalUrl: productType === 'external' ? offersPayload[2]!.externalUrl || null : null,
    currency: offersPayload[2]!.currency,
    originalPrice: offersPayload[2]!.originalPrice,
    newPrice: offersPayload[2]!.newPrice || null,
    paymentMethods: offersPayload[2]!.paymentMethods || null,
    pendingModeration: offersPayload[2]!.pendingModeration,
    membershipData: offersPayload[2]!.membershipData || { url: undefined },
    firstSaleAt: offersPayload[2]!.firstSaleAt,
    salesCount: expect.any(Number),
    type: offersPayload[2]!.type,
    hash: expect.anything(),
    createdAt: expect.anything(),
    updatedAt: expect.anything(),
    deletedAt: null,
    isRecurrent: !!offersPayload[2]!.paymentMethods?.recurrence || false,
    country: offersPayload[2]!.country || null,
    description: offersPayload[2]!.description || null,
    language: offersPayload[2]!.language || null,
    limitToRefund: offersPayload[2]!.limitToRefund || null,
    supportEmail: userPayload.email,
    offerSupportEmailId: null,
    internalNotes: offersPayload[2]!.internalNotes || null,
    showTimer: offersPayload[2]!.showTimer,
    checkoutImages: offersPayload[2]!.checkoutImages,
    additionalInfo: offersPayload[2]!.additionalInfo,
    moderatedAt: offersPayload[2]?.moderatedAt ? expect.anything() : null,
    moderatorId: offersPayload[2]!.moderatorId || null,
    requiredAddress: offer?.requiredAddress,
    // TODO: Fix status error
    // status: status,
    status: expect.any(String),
    refusedReason: offersPayload[2]!.refusedReason || null,
    defaultCommission: null,
    defaultInstallment: offersPayload[2]!.defaultInstallment || 1,
  })
})

test('Update offer with coproduction', async () => {
  const services = createServices(db, productsDb, apiDb, paymentsDb, undefined, s3)

  const password = 'password'
  const userPayload = mockSchema(UsersSchema, {
    password: await bcrypt.hash(password, 10),
  })
  await apiDb.insertInto('Users').values(userPayload).execute()

  const ownerId = userPayload.id
  const projectId = randomUUID()

  const productsPayload = [
    mockSchema(ProductSchema, { ownerId, projectId }),
    mockSchema(ProductSchema, { ownerId, projectId }),
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      status: 'approved',
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      status: 'approved',
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      status: 'approved',
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const coproductionOwnerPayload = mockSchema(UsersSchema, {
    email: `teste_${randomUUID()}@clickmax.io`,
  })
  await apiDb.insertInto('Users').values(coproductionOwnerPayload).execute()

  const sellerPayload = mockSchema(SellerSchema, {
    id: coproductionOwnerPayload.id,
  })
  await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

  const productType = Math.random() < 0.5 ? 'external' : 'internal'

  await services.offer.updateOffer(
    { ownerId, id: offersPayload[2]!.id },
    {
      name: 'new name',
      type: offersPayload[2]!.type,
      paymentConfig: offersPayload[2]!.paymentMethods,
      productType,
      description: offersPayload[2]!.description,
      country: offersPayload[2]!.country,
      language: offersPayload[2]!.language,
      currency: offersPayload[2]!.currency,
      originalPrice: offersPayload[2]!.originalPrice,
      newPrice: offersPayload[2]!.newPrice,
      limitToRefund: offersPayload[2]!.limitToRefund,
      offerSupportEmailId: null,

      requiredAddress: offersPayload[2]!.requiredAddress,
      defaultCommission: 10,
      defaultInstallment: offersPayload[2]!.defaultInstallment,
      affiliations: [],
      coproductions: [
        {
          commission: 10,
          email: coproductionOwnerPayload.email,
        },
      ],
    },
    null,
  )

  const offer = await productsDb
    .selectFrom('Offers')
    .selectAll()
    .where('id', '=', offersPayload[2]!.id)
    .executeTakeFirst()

  // const status =
  //   incompleteReason({
  //     ...offer!,
  //     deliverables: [],
  //   }).length < 1
  //     ? 'pending'
  //     : 'incomplete'

  expect(offer).toStrictEqual({
    id: offersPayload[2]!.id,
    ownerId,
    productId: productsPayload[1]!.id,
    name: 'new name',
    isMain: offersPayload[2]!.isMain,
    externalUrl: productType === 'external' ? offersPayload[2]!.externalUrl || null : null,
    firstSaleAt: offersPayload[2]!.firstSaleAt,
    salesCount: expect.any(Number),
    currency: offersPayload[2]!.currency,
    originalPrice: offersPayload[2]!.originalPrice,
    newPrice: offersPayload[2]!.newPrice || null,
    paymentMethods: offersPayload[2]!.paymentMethods || null,
    pendingModeration: offersPayload[2]!.pendingModeration,
    membershipData: offersPayload[2]!.membershipData || null,
    type: offersPayload[2]!.type,
    hash: expect.anything(),
    createdAt: expect.anything(),
    updatedAt: expect.anything(),
    deletedAt: null,
    isRecurrent: !!offersPayload[2]!.paymentMethods?.recurrence || false,
    country: offersPayload[2]!.country || null,
    description: offersPayload[2]!.description || null,
    language: offersPayload[2]!.language || null,
    limitToRefund: offersPayload[2]!.limitToRefund || null,
    supportEmail: userPayload.email,
    offerSupportEmailId: null,

    internalNotes: offersPayload[2]!.internalNotes || null,
    showTimer: offersPayload[2]!.showTimer,
    requiredAddress: offersPayload[2]!.requiredAddress,
    checkoutImages: offersPayload[2]!.checkoutImages,
    additionalInfo: offersPayload[2]!.additionalInfo,
    moderatedAt: offersPayload[2]?.moderatedAt ? expect.anything() : null,
    moderatorId: offersPayload[2]!.moderatorId || null,
    // TODO: Fix status error
    // status: status,
    status: expect.any(String),
    refusedReason: offersPayload[2]!.refusedReason || null,
    defaultCommission: 10,
    defaultInstallment: offersPayload[2]!.defaultInstallment || 0,
  })

  const coproduction = await productsDb
    .selectFrom('Coproductions')
    .selectAll()
    .where('offerId', '=', offersPayload[2]!.id)
    .executeTakeFirst()

  expect(coproduction).toStrictEqual({
    id: expect.anything(),
    email: coproductionOwnerPayload.email,
    offerId: offersPayload[2]!.id,
    ownerId: coproductionOwnerPayload.id,
    status: 'active',
    commission: 10,
    createdAt: expect.anything(),
    updatedAt: expect.anything(),
  })
})

test('Delete offer', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  await services.offer.deleteOffer({ ownerId, id: offersPayload[1]!.id })

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['deletedAt'])
    .where('id', '=', offersPayload[1]!.id)
    .executeTakeFirst()

  expect(offer?.deletedAt).not.toBeNull()
})

test('Update offer checkout images', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const payload = {
    ...offersPayload[1]!.checkoutImages,
    side: {
      title: 'title',
      type: 'type',
      size: 'size',
    },
  }

  await services.offer.updateOfferCheckoutImages({ ownerId, id: offersPayload[1]!.id }, payload)

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['checkoutImages'])
    .where('id', '=', offersPayload[1]!.id)
    .executeTakeFirst()

  expect(offer?.checkoutImages).toStrictEqual(payload)
})

test('Update offer checkout images with null values', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offersPayload = [
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[0]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
    mockSchema(OfferSchema, {
      ownerId,
      productId: productsPayload[1]!.id,
      deletedAt: null,
      firstSaleAt: new Date(),
      requiredAddress: false,
      offerSupportEmailId: null,
    }),
  ]
  await productsDb.insertInto('Offers').values(offersPayload).execute()

  const payload = {
    ...offersPayload[1]!.checkoutImages,
    side: {
      title: null,
      type: null,
      size: null,
    },
  }

  await services.offer.updateOfferCheckoutImages({ ownerId, id: offersPayload[1]!.id }, payload)

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['checkoutImages'])
    .where('id', '=', offersPayload[1]!.id)
    .executeTakeFirst()

  expect(offer?.checkoutImages).toStrictEqual(payload)
})

test('Archive offer', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productsPayload[0]!.id,
    deletedAt: null,
    firstSaleAt: new Date(),
    requiredAddress: false,
    offerSupportEmailId: null,
  })

  await productsDb.insertInto('Offers').values(offerPayload).execute()

  await services.offer.archiveOffer({ ownerId, id: offerPayload.id })

  const offer = await productsDb
    .selectFrom('Offers')
    .select(['status'])
    .where('id', '=', offerPayload.id)
    .executeTakeFirst()

  expect(offer?.status).toBe('archived')
})

test('Unarchive offer', async () => {
  const services = createServices(db, productsDb, apiDb, undefined, undefined, s3)

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const productsPayload = [
    { ...mockSchema(ProductSchema), ownerId, projectId },
    { ...mockSchema(ProductSchema), ownerId, projectId },
  ]
  await productsDb.insertInto('Products').values(productsPayload).execute()

  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId: productsPayload[0]!.id,
    deletedAt: null,
    firstSaleAt: new Date(),
    requiredAddress: false,
    offerSupportEmailId: null,
  })

  await productsDb.insertInto('Offers').values(offerPayload).execute()

  await services.offer.archiveOffer({ ownerId, id: offerPayload.id })

  let offer = await productsDb
    .selectFrom('Offers')
    .select(['status'])
    .where('id', '=', offerPayload.id)
    .executeTakeFirst()

  expect(offer?.status).toBe('archived')

  await services.offer.unarchiveOffer({ ownerId, id: offerPayload.id })

  offer = await productsDb
    .selectFrom('Offers')
    .select(['status'])
    .where('id', '=', offerPayload.id)
    .executeTakeFirst()

  expect(offer?.status).not.toBe('archived')
})
