import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { apiDb, hermesDb } from '../../util/databases.js'
import { getDefaultDomainWithOwner } from '../../util/get-default-domain.js'
import { testServices } from '../../util/setup.js'

describe('Hermes email service', () => {
  test('creates and delete a sender signature', async (t) => {
    const services = testServices('creates and delete a sender signature')

    const { domain, owner } = await getDefaultDomainWithOwner()

    const signature = await services.email.createSenderSignature(
      {
        domainId: domain.id,
        fromEmail: 'hermes-signature@bilhon.tech',
        name: 'Sender Signature Test',
      },
      owner.id,
    )

    // Deleta caso o teste falhar
    t.onTestFailed(async () => {
      await services.email.deleteSenderSignature(signature.id, owner.id)
    })

    const postmarkSignature = await services.email.postmarkAccountClient.getSenderSignature(
      signature.postmarkId,
    )

    expect(postmarkSignature).toBeDefined()
    expect(postmarkSignature.Confirmed).toBeTruthy()

    expect(signature).toBeDefined()
    expect(signature.confirmed).toBeTruthy()

    const isConfirmed = await services.email.verifySenderSignatureConfirmation(
      signature.id,
      owner.id,
    )

    // This would require us to manually open the "fake email" (impossible) and
    // confirm it via link to postmark
    expect(isConfirmed).toBeTruthy()

    // deletes the signature to allow future tests to run
    await services.email.deleteSenderSignature(signature.id, owner.id)

    const senderSignature = await hermesDb
      .selectFrom('EmailSenderSignatures')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .where('postmarkId', '=', signature.postmarkId)
      .executeTakeFirst()

    expect(senderSignature).toBeUndefined()

    await expect(
      services.email.postmarkAccountClient.getSenderSignature(signature.postmarkId),
    ).rejects.toThrowError('This Sender Signature was not found')
  })

  test('list sender signatures', async (t) => {
    const services = testServices('list sender signatures')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const domain = await apiDb
      .insertInto('Domains')
      .returningAll()
      .values({
        ownerId: owner.id,
        name: 'hermes-list-bilhon.tech',
        origin: 'clickmax',
        status: 'active',
        postmarkVerified: true,
      })
      .executeTakeFirstOrThrow()

    const pagination = {
      page: 1,
      perPage: 10,
    }

    const initialList = await services.email.listSenderSignatures(pagination, owner.id)
    expect(initialList.data.length).toBe(0)

    const fromEmail = `${randomUUID()}@${domain.name}`

    const created = await services.email.createSenderSignature(
      {
        domainId: domain.id,
        fromEmail,
        name: 'Domain Signature',
      },
      owner.id,
    )

    // deletes the signature to allow future tests to run
    t.onTestFinished(async () => {
      await services.email.deleteSenderSignature(created.id, owner.id)
    })

    const finalList = await services.email.listSenderSignatures(pagination, owner.id)
    expect(finalList.data.length).toBe(1)
    expect(finalList.data[0]).toStrictEqual(created)
  })

  test('list sender signatures with domain filter', async () => {
    const services = testServices('list sender signatures with domain filter')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar dois domínios diferentes
    const domain1 = await apiDb
      .insertInto('Domains')
      .returningAll()
      .values({
        ownerId: owner.id,
        name: 'domain1-filter.tech',
        origin: 'external',
        status: 'active',
        postmarkVerified: true,
      })
      .executeTakeFirstOrThrow()

    const domain2 = await apiDb
      .insertInto('Domains')
      .returningAll()
      .values({
        ownerId: owner.id,
        name: 'domain2-filter.tech',
        origin: 'external',
        status: 'active',
        postmarkVerified: true,
      })
      .executeTakeFirstOrThrow()

    const pagination = {
      page: 1,
      perPage: 10,
    }

    // Criar sender signatures para ambos os domínios
    const signature1 = await hermesDb
      .insertInto('EmailSenderSignatures')
      .values({
        confirmed: true,
        domain: domain1.name,
        emailAddress: `test1@${domain1.name}`,
        name: 'Domain 1 Signature',
        ownerId: owner.id,
        postmarkId: 1,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const signature2 = await hermesDb
      .insertInto('EmailSenderSignatures')
      .values({
        confirmed: true,
        domain: domain2.name,
        emailAddress: `test2@${domain2.name}`,
        name: 'Domain 2 Signature',
        ownerId: owner.id,
        postmarkId: 2,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Testar listagem sem filtro - deve retornar ambos
    const allSignatures = await services.email.listSenderSignatures(pagination, owner.id)
    expect(allSignatures.data.length).toBe(2)
    expect(allSignatures.data.map((s) => s.id).sort()).toEqual(
      [signature1.id, signature2.id].sort(),
    )

    // Testar filtro por domain1
    const domain1Signatures = await services.email.listSenderSignatures(
      { ...pagination, domainNames: [domain1.name] },
      owner.id,
    )
    expect(domain1Signatures.data.length).toBe(1)
    expect(domain1Signatures.data[0]?.id).toBe(signature1.id)
    expect(domain1Signatures.data[0]?.domain).toBe(domain1.name)

    // Testar filtro por domain2
    const domain2Signatures = await services.email.listSenderSignatures(
      { ...pagination, domainNames: [domain2.name] },
      owner.id,
    )
    expect(domain2Signatures.data.length).toBe(1)
    expect(domain2Signatures.data[0]?.id).toBe(signature2.id)
    expect(domain2Signatures.data[0]?.domain).toBe(domain2.name)

    // Testar filtro por ambos os domínios
    const bothDomainsSignatures = await services.email.listSenderSignatures(
      { ...pagination, domainNames: [domain1.name, domain2.name] },
      owner.id,
    )
    expect(bothDomainsSignatures.data.length).toBe(2)
    expect(bothDomainsSignatures.data.map((s) => s.id).sort()).toEqual(
      [signature1.id, signature2.id].sort(),
    )

    // Testar filtro com array vazio - deve retornar todas as signatures (comportamento igual ao sem filtro)
    const emptyFilterSignatures = await services.email.listSenderSignatures(
      { ...pagination, domainNames: [] },
      owner.id,
    )
    expect(emptyFilterSignatures.data.length).toBe(2)
    expect(emptyFilterSignatures.data.map((s) => s.id).sort()).toEqual(
      [signature1.id, signature2.id].sort(),
    )

    // Testar filtro por domínio inexistente
    const nonExistentDomainSignatures = await services.email.listSenderSignatures(
      { ...pagination, domainNames: ['nonexistent.tech'] },
      owner.id,
    )
    expect(nonExistentDomainSignatures.data.length).toBe(0)
  })

  test('it is not possible to create a sender signature with unverified domain', async () => {
    const services = testServices(
      'it is not possible to create a sender signature with unverified domain',
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const domain = await apiDb
      .insertInto('Domains')
      .values({
        ownerId: owner.id,
        name: 'unverifybilhon.tech',
        origin: 'unverifybilhon.tech',
        status: 'active',
        postmarkVerified: false,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await expect(() =>
      services.email.createSenderSignature(
        {
          domainId: domain.id,
          fromEmail: 'create-hermes-signature@unverifybilhon.tech',
          name: 'Create Sender Signature',
        },
        owner.id,
      ),
    ).rejects.toThrow('Domain not verified.')
  })
})
