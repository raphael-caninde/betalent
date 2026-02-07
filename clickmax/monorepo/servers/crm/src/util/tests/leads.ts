import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { LeadSubmissionsSchema, PublicIngestLinksSchema } from '@clickmax/models/crm'
import { IngestTokenSchema } from '../../ingest/models.js'
import { Env } from '../environment.js'
import { crmDb } from './databases.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export async function createFakeLeads(
  ownerId: string,
  projectId: string | null = randomUUID(),
  amount = 10,
  telephone?: string,
  email?: string,
  birthday?: Date,
  addLeadSubmissions = true,
  deletedAt = false,
) {
  const leads = []

  const publicIngestLink = await crmDb
    .insertInto('PublicIngestLinks')
    .values(
      mockSchema(PublicIngestLinksSchema, {
        ownerId,
        urlToken: randomUUID(),
        active: true,
      }),
    )
    .returningAll()
    .executeTakeFirstOrThrow()

  // Isso não pode ser um Promise.all pois cada lead precisa
  // ter um intervalo de inserção diferente para os orderBy
  // funcionar corretamente
  for (let i = 0; i < amount; i++) {
    const payload = mockSchema(IngestTokenSchema)

    const lead = await crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        email: email || `${payload.email.split('@', 1)[0]}@bilhon.tech`,
        name: `lead-name-${Math.random()}`,
        telephone: telephone || payload.telephone,
        publicIngestLinkId: publicIngestLink.id,
        projectId,
        pageId: randomUUID(),
        funnelId: randomUUID(),
        visitors: [],
        birthday,
        deletedAt: deletedAt ? new Date() : null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    if (addLeadSubmissions) {
      await crmDb
        .insertInto('LeadSubmissions')
        .values(
          mockSchema(LeadSubmissionsSchema, {
            leadId: lead.id,
            utmSource: lead.email,
          }),
        )
        .executeTakeFirst()
    }

    leads.push(lead)
  }

  return leads
}
