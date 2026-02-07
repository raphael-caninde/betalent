import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import pino from 'pino'
import { describe, expect, test } from 'vitest'
import { getEmailDomain } from '../../../src/providers/email/util.js'
import { apiDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'

describe('Hermes email domain service', () => {
  test('register domain', async (t) => {
    const logger = pino({ level: 'error', transport: { target: 'pino-pretty' } })
    const services = testServices('register domain')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const hostnames = [
      'test-hermes-bilhon.com',
      'www.test-hermes-bilhon.com',
      'teste.test-hermes-bilhon.com',
      'www.teste.test-hermes-bilhon.com',
    ] as const

    for (const hostname of hostnames) {
      let domain = await apiDb
        .insertInto('Domains')
        .values({
          ownerId: owner.id,
          name: hostname,
          origin: 'external',
          status: 'active',
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      expect(domain.postmarkDomainId).toBeNull()

      const result = await services.email.registerPostmarkDomain(
        { domainId: domain.id },
        owner.id,
        logger,
      )

      // cleanup
      t.onTestFinished(async () => {
        try {
          await services.email.postmarkAccountClient.deleteDomain(result.DomainId)
        } catch {}
      })

      expect(result).toBeDefined()
      expect(result.DomainName).toBe(getEmailDomain(domain.name))

      domain = await apiDb
        .selectFrom('Domains')
        .where('deletedAt', 'is', null)
        .selectAll()
        .where('id', '=', domain.id)
        .executeTakeFirstOrThrow()

      expect(domain.postmarkDomainId).toBeDefined()
    }

    //registrar um domain ja registrado
    {
      const domain = await apiDb
        .selectFrom('Domains')
        .select('id')
        .where('name', '=', hostnames[0])
        .executeTakeFirstOrThrow()

      const result = await services.email.registerPostmarkDomain(
        { domainId: domain.id },
        owner.id,
        logger,
      )

      expect(result).toBeDefined()
      expect(result.DomainName).toBe(getEmailDomain(hostnames[0]))
    }

    //registrar um domain like domain deletado
    {
      // delete domain
      let oldDomain = await apiDb
        .updateTable('Domains')
        .returningAll()
        .set({
          deletedAt: new Date(),
          status: 'disconnected',
          name: 'test-hermes-bilhon.com|whatever',
        })
        .where('name', '=', hostnames[0])
        .executeTakeFirstOrThrow()

      // reset new domain
      let newDomain = await apiDb
        .updateTable('Domains')
        .returningAll()
        .where('name', '=', 'www.test-hermes-bilhon.com')
        .set({
          postmarkDomainId: null,
        })
        .executeTakeFirstOrThrow()

      const result = await services.email.registerPostmarkDomain(
        { domainId: newDomain.id },
        owner.id,
        logger,
      )

      oldDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', 'test-hermes-bilhon.com|whatever')
        .executeTakeFirstOrThrow()

      newDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', hostnames[1])
        .executeTakeFirstOrThrow()

      expect(result).toBeDefined()
      expect(result.DomainName).toBe(getEmailDomain(hostnames[1]))
      expect(newDomain.postmarkDomainId).toBe(oldDomain.postmarkDomainId)
    }

    //registra um domain like sub domain deletado
    {
      // delete domain
      let oldDomain = await apiDb
        .updateTable('Domains')
        .returningAll()
        .set({
          deletedAt: new Date(),
          status: 'disconnected',
          name: `${hostnames[3]}|whatever`,
        })
        .where('name', '=', hostnames[3])
        .executeTakeFirstOrThrow()

      // reset new domain
      let newDomain = await apiDb
        .updateTable('Domains')
        .returningAll()
        .where('name', '=', hostnames[2])
        .set({
          postmarkDomainId: null,
        })
        .executeTakeFirstOrThrow()

      const result = await services.email.registerPostmarkDomain(
        { domainId: newDomain.id },
        owner.id,
        logger,
      )

      oldDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', `${hostnames[3]}|whatever`)
        .executeTakeFirstOrThrow()

      newDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', hostnames[2])
        .executeTakeFirstOrThrow()

      expect(result).toBeDefined()
      expect(result.DomainName).toBe(getEmailDomain(hostnames[2]))
      expect(newDomain.postmarkDomainId).toBe(oldDomain.postmarkDomainId)
    }

    //registra um domain com o mesmo hostname deletado
    {
      const hostname = 'www.test-hermes-bilhon.com'

      // delete domain
      let oldDomain = await apiDb
        .updateTable('Domains')
        .returningAll()
        .set({
          deletedAt: new Date(),
          status: 'disconnected',
          // ao deletar um domain é adicionado '|${domainId}' ao name para evitar conflitos ao recriar
          // https://github.com/bilhon-technologies/clickmax/blob/034d938f3b7cdb7832eb5ea1f59cebf1475533b9/api/models/domain.js#L136
          name: `${hostname}|whatever`,
        })
        .where('name', '=', hostname)
        .executeTakeFirstOrThrow()

      // new domain same hostname
      let newDomain = await apiDb
        .insertInto('Domains')
        .values({
          ownerId: owner.id,
          name: hostname,
          origin: 'external',
          status: 'active',
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const result = await services.email.registerPostmarkDomain(
        { domainId: newDomain.id },
        owner.id,
        logger,
      )

      oldDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', `${hostname}|whatever`)
        .executeTakeFirstOrThrow()

      newDomain = await apiDb
        .selectFrom('Domains')
        .selectAll()
        .where('name', '=', hostname)
        .executeTakeFirstOrThrow()

      expect(result).toBeDefined()
      expect(result.DomainName).toBe(getEmailDomain(hostname))
      expect(newDomain.postmarkDomainId).toBe(oldDomain.postmarkDomainId)
    }
  })

  test('unregister domain', async () => {
    const services = testServices('unregister domain')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const postmarkDomain = await services.email.postmarkAccountClient.createDomain({
      Name: 'unregister-test.hermes-bilhon.com',
      ReturnPathDomain: 'pm-bounces.unregister-test.hermes-bilhon.com',
    })

    let domain = await apiDb
      .insertInto('Domains')
      .values({
        ownerId: owner.id,
        name: 'unregister-test.hermes-bilhon.com',
        origin: 'unregister-test.hermes-bilhon.com',
        status: 'active',
        postmarkVerified: true,
        postmarkDomainId: postmarkDomain.ID,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await services.email.unregisterPostmarkDomain(domain.id, owner.id)

    domain = await apiDb
      .selectFrom('Domains')
      .where('deletedAt', 'is', null)
      .selectAll()
      .where('id', '=', domain.id)
      .executeTakeFirstOrThrow()

    expect(domain.postmarkVerified).toBe(false)
    expect(domain.postmarkDomainId).toBeNull()

    // verify that the domain was deleted from postmark
    await expect(
      services.email.postmarkAccountClient.getDomain(postmarkDomain.ID),
    ).rejects.toThrowError('This domain was not found')
  })

  test('list domains', async () => {
    const services = testServices('list domains')

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    await apiDb
      .insertInto('Domains')
      .values({
        ownerId: owner.id,
        name: 'list.domain.com',
        origin: 'list.domain.com',
        status: 'active',
        postmarkVerified: true,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const domains = await services.email.listPostmarkDomains({ page: 1, perPage: 10 }, owner.id)

    expect(domains.data).toHaveLength(1)
    expect(domains.data[0]!.name).toBe('list.domain.com')
    expect(domains.data[0]!.domainName).toBe('list.domain.com')
    expect(domains.data[0]!.createdAt).toBeDefined()
    expect(domains.meta.countItens).toBe(1)
  })
})
