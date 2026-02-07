import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import path from 'node:path'
import { TestUserHeader } from '@clickmax/auth'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import formAutoContent from 'form-auto-content'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

const csvFilePaths = {
  valid: {
    withComma: 'data/valid-leads-with-comma.csv',
    withCommaExtraField: 'data/valid-leads-with-comma-extra-field.csv',
    withDuplicatedEmail: 'data/valid-leads-with-duplicated-email.csv',
    withSemiColon: 'data/valid-leads-with-semicolon.csv',
    withBlankSpace: 'data/valid-leads-with-blank-space.csv',
    withAdditionalBlankLine: 'data/valid-leads-with-additional-blank-line.csv',
    fromGoogleSheets: 'data/valid-from-google-sheets.csv',
    withUppercaseHeaders: 'data/valid-leads-with-uppercase-headers.csv',
  },
  invalid: {
    withoutHeader: 'data/invalid-leads-without-header.csv',
    invalidLeads: 'data/invalid-leads.csv',
  },
}

describe('import Leads', () => {
  async function createOwnerThenImportLeadCsvBasedOnPath(
    pathname: string,
    ownerId: string = randomUUID(),
    tagIds: string[] = [],
  ) {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const pathResolved = path.join(import.meta.dirname, pathname)
    const output = await services.leads.importLeadsCsv(pathResolved, tagIds, [], ownerId)

    const leads = await crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .orderBy('name', 'asc')
      .execute()

    return { leads, output, ownerId }
  }

  test('should expect success on import formatted csv (WITH COMMA) and apply tags', async () => {
    const ownerId = randomUUID()
    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'tag1',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag2',
          color: '000000',
          ownerId,
        },
      ])
      .returning(['id'])
      .execute()

    if (!tag1 || !tag2) {
      throw new Error('Failed to create tags')
    }

    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withComma,
      ownerId,
      [tag1.id, tag2.id],
    )

    const leadsDb = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .orderBy('name', 'asc')
      .selectAll()
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('AppliedTags')
            .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
            .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
            .whereRef('AppliedTags.leadId', '=', 'Leads.id'),
        ).as('tags'),
      )
      .execute()

    const tagIds = [tag1.id, tag2.id]
    expect(
      leadsDb.every((lead) => lead.tags.every((tag) => tagIds.includes(tag.tag_id))),
    ).toBeTruthy()

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv with duplicated email and apply tags', async () => {
    const ownerId = randomUUID()
    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'tag1',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag2',
          color: '000000',
          ownerId,
        },
      ])
      .returning(['id'])
      .execute()

    if (!tag1 || !tag2) {
      throw new Error('Failed to create tags')
    }

    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withDuplicatedEmail,
      ownerId,
      [tag1.id, tag2.id],
    )

    const leadsDb = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .orderBy('name', 'asc')
      .selectAll()
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('AppliedTags')
            .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
            .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
            .whereRef('AppliedTags.leadId', '=', 'Leads.id'),
        ).as('tags'),
      )
      .execute()

    const tagIds = [tag1.id, tag2.id]
    expect(
      leadsDb.every((lead) => lead.tags.every((tag) => tagIds.includes(tag.tag_id))),
    ).toBeTruthy()

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH COMMA)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(csvFilePaths.valid.withComma)

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH COMMA EXTRA FIELD)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withCommaExtraField,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH DUPLICATED EMAIL) IN BATCH', async () => {
    const { leads, output } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withDuplicatedEmail,
    )

    expect(output.metrics.total).toBe(5)
    expect(output.metrics.success).toBe(4)
    expect(output.metrics.failedWithDuplicatedEmail).toBe(1)
    expect(output.validationErrors.length).toBe(0)

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH DUPLICATED EMAIL) WITH ALREADY EMAIL REGISTERED', async () => {
    const ownerId = randomUUID()
    await crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        name: 'lead2',
        email: 'lead2@teste.com',
        telephone: '35912344321',
      })
      .execute()

    const { leads, output } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withDuplicatedEmail,
      ownerId,
    )

    expect(output.metrics.total).toBe(5)
    expect(output.metrics.success).toBe(3)
    expect(output.metrics.failedWithDuplicatedEmail).toBe(2)
    expect(output.validationErrors.length).toBe(0)

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH SEMICOLON)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withSemiColon,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv (WITH BLANK SPACE)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withBlankSpace,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')

    expect(leads[3]!.name).toBe('lead4')
    expect(leads[3]!.email).toBe('lead4@teste.com')
    expect(leads[3]!.createdAt.toISOString()).toBe(new Date('2024-05-05').toISOString())
    expect(leads[3]!.telephone).toBe('22912344444')
  })

  test('should expect success on import formatted csv (WITH ADDITIONAL BLANK LINE)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withAdditionalBlankLine,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')

    expect(leads[3]!.name).toBe('lead4')
    expect(leads[3]!.email).toBe('lead4@teste.com')
    expect(leads[3]!.createdAt.toISOString()).toBe(new Date('2024-05-05').toISOString())
    expect(leads[3]!.telephone).toBe('22912344444')

    expect(leads[2]!.name).toBe('lead3')
    expect(leads[2]!.email).toBe('lead3@teste.com')
    expect(leads[2]!.createdAt.toISOString()).toBe(new Date('2024-07-15').toISOString())
    expect(leads[2]!.telephone).toBe('5535911111111')
  })

  test('should expect success on import formatted csv (WITH VALID_FROM_GOOGLE_SHEETS)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.fromGoogleSheets,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('google-sheet0')
    expect(leads[0]!.email).toBe('google-sheet0@gmail.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-05-05').toISOString())
    expect(leads[0]!.telephone).toBe('22912344444')
  })

  test('should expect success on import formatted csv (WITH UPPERCASE HEADERS)', async () => {
    const { leads } = await createOwnerThenImportLeadCsvBasedOnPath(
      csvFilePaths.valid.withUppercaseHeaders,
    )

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })
})

describe('import Leads Errors', () => {
  test('should expect error on import invalid leads (MISSING HEADERS)', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.invalid.withoutHeader)
    await expect(() =>
      services.leads.importLeadsCsv(pathResolved, [], [], owner.id),
    ).rejects.toThrow()

    const leads = await crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .execute()

    expect(leads).toHaveLength(0)
  })

  test('should expect error on import invalid leads (MISSING EMAIL)', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const beforeCreateLead = new Date()
    const pathResolved = path.join(import.meta.dirname, csvFilePaths.invalid.invalidLeads)
    const response = await services.leads.importLeadsCsv(pathResolved, [], [], owner.id)
    expect(response.metrics.success).toBe(3)
    expect(response.metrics.failedWithDuplicatedEmail).toBe(0)
    expect(response.validationErrors.length).toBe(1)
    expect(response.validationErrors[0]?.line).toBe(3)

    const leads = await crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .execute()

    expect(leads).toHaveLength(3)

    // Mesmo com uma data inválida sendo passada no csv, o lead é inserido com a data atual
    const leadWithCurrentDate = await crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .where('Leads.name', '=', 'lead4')
      .executeTakeFirstOrThrow()

    expect(leadWithCurrentDate.createdAt.getTime()).greaterThan(beforeCreateLead.getTime())
  })

  test('should throw error on invalid filepath', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    await expect(() =>
      services.leads.importLeadsCsv('inexistent.csv', [], [], randomUUID()),
    ).rejects.toThrow("ENOENT: no such file or directory, open 'inexistent.csv'")
  })

  test('should expect error on import invalid leads on server', async () => {
    const app = await createTestFastifyInstance()

    const owner = await app.apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.invalid.invalidLeads)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({ leadsCsv: createReadStream(pathResolved) })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: owner.id,
        ...form.headers,
      },
    })

    expect(res.json()).toStrictEqual({
      metrics: {
        success: 3,
        total: 4,
        tagsApplied: 0,
        failedWithDuplicatedEmail: 0,
      },
      validationErrors: [
        {
          line: 3,
          errorMessage: 'data/email must match format "email"',
        },
      ],
    })

    const leads = await app.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .orderBy('name', 'asc')
      .execute()

    expect(leads).toHaveLength(3)
  })
})

describe('e2e import leads', () => {
  test('should expect success on import formatted csv on server (WITH COMMA)', async () => {
    const app = await createTestFastifyInstance()

    const owner = await app.apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.valid.withComma)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({ leadsCsv: createReadStream(pathResolved) })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: owner.id,
        ...form.headers,
      },
    })

    expect(res.json()).toBeTruthy()

    const leads = await app.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .orderBy('name', 'asc')
      .execute()

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect success on import formatted csv on server (WITH SEMICOLLON)', async () => {
    const app = await createTestFastifyInstance()

    const owner = await app.apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.valid.withSemiColon)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({ leadsCsv: createReadStream(pathResolved) })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: owner.id,
        ...form.headers,
      },
    })

    expect(res.json()).toBeTruthy()

    const leads = await app.crmDb
      .selectFrom('Leads')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .orderBy('name', 'asc')
      .execute()

    expect(leads).toHaveLength(4)
    expect(leads[0]!.name).toBe('lead1')
    expect(leads[0]!.email).toBe('lead1@teste.com')
    expect(leads[0]!.createdAt.toISOString()).toBe(new Date('2024-06-2').toISOString())
    expect(leads[0]!.telephone).toBe('35912344321')
  })

  test('should expect error on import invalid leads (MISSING HEADERS)', async () => {
    const app = await createTestFastifyInstance()

    const owner = await app.apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.invalid.withoutHeader)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({ leadsCsv: createReadStream(pathResolved) })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: owner.id,
        ...form.headers,
      },
    })

    expect(res.statusCode).toBe(400)
    expect(res.json()).toStrictEqual({
      error: 'Bad Request',
      message: 'Invalid CSV file. Invalid columns.',
      statusCode: 400,
    })
  })

  test('should expect error on import invalid leads (MISSING EMAIL)', async () => {
    const app = await createTestFastifyInstance()

    const owner = await app.apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.invalid.invalidLeads)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({ leadsCsv: createReadStream(pathResolved) })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: owner.id,
        ...form.headers,
      },
    })

    expect(res.json()).toStrictEqual({
      metrics: {
        success: 3,
        total: 4,
        tagsApplied: 0,
        failedWithDuplicatedEmail: 0,
      },
      validationErrors: [
        {
          line: 3,
          errorMessage: 'data/email must match format "email"',
        },
      ],
    })
    expect(res.statusCode).toBe(200)
  })

  test('should apply tag on lead create by csv', async () => {
    const app = await createTestFastifyInstance()

    const ownerId = randomUUID()

    const [tag1, tag2] = await Promise.all([
      app.crmDb
        .insertInto('Tags')
        .values({
          name: 'tag1',
          color: '000000',
          ownerId: ownerId,
        })
        .returning(['id'])
        .executeTakeFirst(),
      app.crmDb
        .insertInto('Tags')
        .values({
          name: 'tag2',
          color: '000000',
          ownerId: ownerId,
        })
        .returning(['id'])
        .executeTakeFirst(),
    ])

    assert(tag1, 'tag1 should be defined')
    assert(tag2, 'tag1 should be defined')

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.valid.withComma)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({
      leadsCsv: createReadStream(pathResolved),
      tagIds: [{ value: tag1.id }, { value: tag2.id }],
    })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: ownerId,
        ...form.headers,
      },
    })

    expect(res.json()).toBeTruthy()

    const leads = await app.crmDb
      .selectFrom('Leads')
      .distinctOn('Leads.id')
      .leftJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id')
      .select([
        'Leads.id as leadId',
        'Leads.name',
        'Leads.email',
        'Leads.telephone',
        'Leads.createdAt',
      ])
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('AppliedTags')
            .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
            .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
            .whereRef('AppliedTags.leadId', '=', 'Leads.id'),
        ).as('tags'),
      )
      .where('ownerId', '=', ownerId)
      .execute()

    expect(leads).toHaveLength(4)
    expect(leads.every((lead) => lead.tags.every((tag) => [tag1.id, tag2.id].includes(tag.tag_id))))
  })

  test('should apply tag on lead create by csv (single tag)', async () => {
    const app = await createTestFastifyInstance()

    const ownerId = randomUUID()

    const tag1 = await app.crmDb
      .insertInto('Tags')
      .values({
        name: 'tag1',
        color: '000000',
        ownerId: ownerId,
      })
      .returning(['id'])
      .executeTakeFirst()

    assert(tag1, 'tag1 should be defined')

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.valid.withComma)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({
      leadsCsv: createReadStream(pathResolved),
      tagIds: { value: tag1.id },
    })

    const res = await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: ownerId,
        ...form.headers,
      },
    })

    expect(res.json()).toBeTruthy()

    const leads = await app.crmDb
      .selectFrom('Leads')
      .distinctOn('Leads.id')
      .leftJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id')
      .select([
        'Leads.id as leadId',
        'Leads.name',
        'Leads.email',
        'Leads.telephone',
        'Leads.createdAt',
      ])
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('AppliedTags')
            .innerJoin('Tags', 'Tags.id', 'AppliedTags.tagId')
            .select(['Tags.name as tag_name', 'Tags.id as tag_id'])
            .whereRef('AppliedTags.leadId', '=', 'Leads.id'),
        ).as('tags'),
      )
      .where('ownerId', '=', ownerId)
      .execute()

    expect(leads).toHaveLength(4)
    expect(leads.every((lead) => lead.tags.every((tag) => [tag1.id].includes(tag.tag_id))))
  })

  test('should apply list on lead create by csv (single list)', async () => {
    const app = await createTestFastifyInstance()

    const ownerId = randomUUID()

    const list1 = await app.crmDb
      .insertInto('Lists')
      .values({
        name: 'list1',
        description: 'list1 description',
        filter: {},
        ownerId: ownerId,
      })
      .returning(['id'])
      .executeTakeFirst()

    assert(list1, 'list1 should be defined')

    const pathResolved = path.join(import.meta.dirname, csvFilePaths.valid.withComma)
    //@ts-expect-error formAutoContent typed
    const form = formAutoContent({
      leadsCsv: createReadStream(pathResolved),
      listIds: { value: list1.id },
    })

    await app.inject({
      method: 'POST',
      url: '/leads/csv/import',
      payload: form.payload,
      headers: {
        [TestUserHeader]: ownerId,
        ...form.headers,
      },
    })

    const list = await app.crmDb
      .selectFrom('Lists')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .where('name', '=', 'list1')
      .executeTakeFirst()

    expect(list).toBeDefined()
    expect(list!.filter.includes?.length).toBe(4)
  })
})
