import type { FastifyInstance } from 'fastify'
import { zeroBounceValidateBatch } from '../../util/zerobounce.js'

const shouldExecute = false
export async function advancedLeadEmailValidationJob({ crmDb, log }: FastifyInstance) {
  if (!shouldExecute) return

  const leads = await crmDb
    .selectFrom('Leads')
    .select(['email'])
    .where('email', 'is not', null)
    .where('emailStatus', '=', 'pending')
    .distinctOn('email')
    // Limite de requisições em batch permitido pelo zerobounce
    // Talvez seja interessante utilizar o endpoint de CSV que tem um rate limit maior
    // https://www.zerobounce.net/docs/email-validation-api-quickstart/#batch_validate_emails__v2__
    // 200 é o limite máximo permitido. 5x por minuto
    .limit(200)
    .execute()

  if (!leads.length) {
    log?.info?.({ message: 'JOB [processZeroBounceJob]', processed: 0 })
    return
  }

  const result = await zeroBounceValidateBatch(leads.map((lead) => lead.email!))

  const validatedEmails = result.email_batch
    .filter((res) => res.status === 'valid')
    .map((res) => res.address)

  const invalidEmailsAndStatus = result.email_batch
    .filter((res) => res.status !== 'valid')
    .map((res) => ({
      address: res.address,
      status: res.status,
      sub_status: res.sub_status,
    }))

  const batch = []
  const limitOfSimultaneousUpdates = 30
  const now = new Date()

  if (validatedEmails.length) {
    batch.push(
      crmDb
        .updateTable('Leads')
        // Emails válidos não precisam de motivos segmentados, logo da pra atualizar todos de uma vez
        .where('email', 'in', validatedEmails)
        .set({
          emailValidatedAt: now,
          emailStatus: 'valid',
          emailInvalidReason: null,
        })
        .execute(),
    )
  }

  for (const invalidEmail of invalidEmailsAndStatus) {
    batch.push(
      crmDb
        .updateTable('Leads')
        .where('email', '=', invalidEmail.address)
        .set({
          emailValidatedAt: now,
          emailStatus: 'invalid',
          emailInvalidReason: `${invalidEmail.status} - ${invalidEmail.sub_status}`,
        })
        .execute(),
    )

    if (batch.length >= limitOfSimultaneousUpdates) {
      await Promise.all(batch)
      batch.length = 0
    }
  }

  if (batch.length > 0) {
    await Promise.all(batch)
    batch.length = 0
  }

  const logResult = {
    message: 'JOB [processZeroBounceJob]',
    processed: leads.length,
    validated: validatedEmails.length,
    invalid: invalidEmailsAndStatus.length,
  }

  log?.info(logResult)

  return logResult
}
