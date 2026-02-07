import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { apiDb, hermesDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'

describe('Hermes email metrics service', () => {
  test('get email metrics', async () => {
    const services = testServices('get email metrics')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const emptyMetrics = await services.email.getEmailMetrics(owner.id)

    expect(emptyMetrics).toStrictEqual({
      totalSenderSignatures: 0,
      connectedSenderSignatures: 0,
      disconnectedSenderSignatures: 0,
    })

    await Promise.all([
      hermesDb
        .insertInto('EmailSenderSignatures')
        .values([
          {
            ownerId: owner.id,
            emailAddress: 'test1@domain1.com',
            name: 'Test 1',
            domain: 'domain1.com',
            postmarkId: 1,
            confirmed: true,
            replyToEmailAddress: 'reply1@domain1.com',
          },
          {
            ownerId: owner.id,
            emailAddress: 'test2@domain1.com',
            name: 'Test 2',
            domain: 'domain1.com',
            postmarkId: 2,
            confirmed: true,
            replyToEmailAddress: 'reply2@domain1.com',
          },
          {
            ownerId: owner.id,
            emailAddress: 'test3@domain2.com',
            name: 'Test 3',
            domain: 'domain2.com',
            postmarkId: 3,
            confirmed: true,
            replyToEmailAddress: 'reply3@domain2.com',
          },
        ])
        .execute(),

      apiDb
        .insertInto('Domains')
        .values([
          {
            ownerId: owner.id,
            name: 'domain1.com',
            origin: 'domain1.com',
            status: 'active',
            postmarkDomainId: 1,
            postmarkVerified: true,
          },
          {
            ownerId: owner.id,
            name: 'domain2.com',
            origin: 'domain2.com',
            status: 'active',
            postmarkDomainId: 2,
            postmarkVerified: true,
          },
        ])
        .execute(),

      apiDb
        .insertInto('Domains')
        .values([
          {
            ownerId: owner.id,
            name: 'domain3.com',
            origin: 'domain3.com',
            status: 'active',
            postmarkDomainId: null,
            postmarkVerified: false,
          },
          {
            ownerId: owner.id,
            name: 'domain4.com',
            origin: 'domain4.com',
            status: 'active',
            postmarkDomainId: null,
            postmarkVerified: false,
          },
          {
            ownerId: owner.id,
            name: 'domain5.com',
            origin: 'domain5.com',
            status: 'active',
            postmarkDomainId: null,
            postmarkVerified: false,
          },
        ])
        .execute(),
    ])

    const metricsWithData = await services.email.getEmailMetrics(owner.id)
    expect(metricsWithData).toEqual({
      totalSenderSignatures: 3,
      connectedSenderSignatures: 3,
      disconnectedSenderSignatures: 0,
    })

    await Promise.all([
      hermesDb
        .insertInto('EmailSenderSignatures')
        .values([
          {
            ownerId: owner.id,
            emailAddress: 'test4@domain6.com',
            name: 'Test 4',
            domain: 'domain6.com',
            postmarkId: 4,
            confirmed: true,
            replyToEmailAddress: 'reply4@domain6.com',
          },
          {
            ownerId: owner.id,
            emailAddress: 'test5@domain7.com',
            name: 'Test 5',
            domain: 'domain7.com',
            postmarkId: 5,
            confirmed: true,
            replyToEmailAddress: 'reply5@domain7.com',
          },
        ])
        .execute(),

      apiDb
        .insertInto('Domains')
        .values([
          {
            ownerId: owner.id,
            name: 'domain6.com',
            origin: 'domain6.com',
            status: 'active',
            postmarkDomainId: 4,
            postmarkVerified: true,
          },
          {
            ownerId: owner.id,
            name: 'domain7.com',
            origin: 'domain7.com',
            status: 'active',
            postmarkDomainId: 5,
            postmarkVerified: true,
          },
          {
            ownerId: owner.id,
            name: 'domain8.com',
            origin: 'domain8.com',
            status: 'active',
            postmarkDomainId: 6,
            postmarkVerified: true,
            deletedAt: new Date(),
          },
        ])
        .execute(),

      apiDb
        .insertInto('Domains')
        .values([
          {
            ownerId: owner.id,
            name: 'domain9.com',
            origin: 'domain9.com',
            status: 'active',
            postmarkDomainId: null,
            postmarkVerified: false,
          },
          {
            ownerId: owner.id,
            name: 'domain10.com',
            origin: 'domain10.com',
            status: 'active',
            postmarkDomainId: null,
            postmarkVerified: false,
            deletedAt: new Date(),
          },
        ])
        .execute(),
    ])

    const metricsWithDeleted = await services.email.getEmailMetrics(owner.id)
    expect(metricsWithDeleted).toEqual({
      // 3 do teste anterior + 2 novos
      totalSenderSignatures: 5,
      // Todas as assinaturas são consideradas conectadas (comportamento atual)
      connectedSenderSignatures: 5,
      // Sempre 0 conforme implementação atual
      disconnectedSenderSignatures: 0,
    })
  })
})
