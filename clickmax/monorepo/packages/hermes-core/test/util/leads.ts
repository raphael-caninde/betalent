import { randomUUID } from 'node:crypto'
import { EmailSchema, mockSchema, TelephoneSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { phoneToE164 } from '../../src/util/phone.js'
import { crmDb, hermesDb } from './databases.js'

export async function createFakeLeads(
  ownerId: string,
  projectId: string | null = randomUUID(),
  amount = 10,
  defaults?: { telephone?: string; email?: string; telegramId?: string; botId?: string },
) {
  const leads = []

  // Isso não pode ser um Promise.all pois cada lead precisa
  // ter um intervalo de inserção diferente para os orderBy
  // funcionar corretamente
  for (let i = 0; i < amount; i++) {
    const payload = mockSchema(
      Type.Object({ name: Type.String(), email: EmailSchema, telephone: TelephoneSchema }),
    )

    const lead = await crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        email: defaults?.email || `${payload.email.split('@', 1)[0]}@bilhon.tech`,
        name: payload.name,
        telephone: phoneToE164(defaults?.telephone || payload.telephone),
        telegramId: defaults?.telegramId,
        projectId,
        pageId: randomUUID(),
        funnelId: randomUUID(),
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    leads.push(lead)
  }

  if (defaults?.botId) {
    await hermesDb
      .insertInto('TelegramBotLead')
      .values(leads.map((l) => ({ botId: defaults.botId!, leadId: l.id! })))
      .execute()
  }

  return leads.sort((a, b) => a.id.localeCompare(b.id))
}
