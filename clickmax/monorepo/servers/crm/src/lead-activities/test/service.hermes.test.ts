import { assert } from 'node:console'
import { randomUUID } from 'node:crypto'
import { kClickMaxEvent } from '@clickmax/base-events'
import { HermesEmailFailedV1 } from '@clickmax/hermes-events'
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
import { createFakeLeads } from '../../util/tests/leads.js'

describe('register hermes lead activity', () => {
  test('register email activity', async () => {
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
    const ownerId = randomUUID()

    const leads = await createFakeLeads(ownerId, null, 1)
    const messageId = randomUUID()
    const messageInstanceId = randomUUID()
    await services.leadsActivities.hermes.registerEmailOpenOrDeliveryOrFailActivity(
      {
        leadId: leads[0]?.id!,
        messageId,
        messageInstanceId,
        ownerId,
      },
      'emailOpen',
      'Email',
      HermesEmailFailedV1[kClickMaxEvent],
    )

    const activities = await services.leadsActivities.listActivitiesByLeadId(leads[0]!.id, ownerId)
    expect(activities.length).toBe(1)
    const [activity] = activities
    assert(activity)
    expect(activity?.name).toEqual('emailOpen')
    expect(activity?.category).toEqual('Email')
    expect(activity?.eventName).toEqual(HermesEmailFailedV1[kClickMaxEvent])
    expect(activity?.aggregateId).toEqual(messageInstanceId)
  })
})
