import { randomUUID } from 'node:crypto'
import { EmailSchema, mockSchema } from '@clickmax/models/base'
import { LeadSubmissionsSchema, PublicIngestLinksSchema } from '@clickmax/models/crm'
import { Type } from '@sinclair/typebox'
import { crmDb } from './databases.js'

const IngestTokenSchema = Type.Object({
  email: EmailSchema,
  name: Type.String(),
  telephone: Type.String({ pattern: /^\d+$/.source }),
})

export async function createFakeLeads(
  ownerId: string,
  projectId: string | null = randomUUID(),
  amount = 10,
  telephone?: string,
  email?: string,
  telegramId?: string | number,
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
        name: payload.name,
        telephone: telephone || payload.telephone,
        publicIngestLinkId: publicIngestLink.id,
        telegramId: telegramId?.toString(),
        projectId,
        pageId: randomUUID(),
        funnelId: randomUUID(),
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('LeadSubmissions')
      .values(
        mockSchema(LeadSubmissionsSchema, {
          leadId: lead.id,
          utmSource: lead.email,
        }),
      )
      .executeTakeFirst()

    leads.push(lead)
  }

  return leads
}
