import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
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
import type { CreateLeadManualSchema } from '../models.js'

describe('update lead manual', () => {
  test('update lead ', async () => {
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

    const payload: CreateLeadManualSchema = {
      email: `${randomUUID()}@example.com`,
      name: 'John Doe',
      telephone: '1234567890',
    }

    const response = await services.leads.createLeadManual(payload, owner.id)

    expect(response.leadId).toBeDefined()

    const otherPhone = '9999999999'
    const city = 'New York'
    const address = {
      number: '1234',
      street: 'Avenida Paulista',
      city: 'São Paulo',
      state: 'SP',
      neighborhood: 'Bela Vista',
      country: 'Brasil',
      zipCode: '01310-100',
      complement: 'Sala 501',
    }
    const profession = 'Developer'
    const name = 'John Doe'
    const language = 'English'

    await services.leads.updateLead(
      {
        id: response.leadId,
        telephone: otherPhone,
        city,
        address,
        profession,
        name,
        language,
      },
      owner.id,
    )

    const updatedLead = await crmDb
      .selectFrom('Leads')
      .where('id', '=', response.leadId)
      .selectAll()
      .executeTakeFirst()

    expect(updatedLead?.telephone).toBe(otherPhone)
    expect(updatedLead?.city).toBe(city)
    expect(updatedLead?.address).toEqual(address)
    expect(updatedLead?.profession).toBe(profession)
    expect(updatedLead?.name).toBe(name)
    expect(updatedLead?.language).toBe(language)
  })
})
