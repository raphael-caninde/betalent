export const cluster = false

export default ({ dbWebhook: { Query }, apiDb }) => {
  return async function({ data }) {
    const { recordId, body, headers, source, eventType, domainName } = data

    try {
      await new Query({ tableName: 'WebhookRecords' })
        .insert({
          id: recordId,
          source,
          status: 'PROCESSING',
          type: eventType || 'domain',
          body,
          headers,
        })
        .run()

      if (!domainName) {
        console.error('Domain webhook processing failed: No domain name provided in webhook payload', body)
        await updateWebhookStatus(Query, recordId, 'FAILED', 'Missing domain name in payload')
        return
      }
      const domain = await apiDb
        .selectFrom('Domains')
        .where('name', '=', domainName)
        .selectAll()
        .executeTakeFirst()

      if (!domain) {
        console.error(`Domain webhook processing failed: Domain ${domainName} not found`)
        await updateWebhookStatus(Query, recordId, 'FAILED', `Domain ${domainName} not found in database`)
        return
      }

      switch (eventType) {
        case 'domain.added':
          await handleDomainAdded(apiDb, domain, body)
          break

        case 'domain.purchased':
          await handleDomainPurchased(apiDb, domain, body)
          break

        case 'domain.propagation.timeout':
          await handleDomainPropagationTimeout(apiDb, domain, body)
          break

        case 'purchase.error':
          await handlePurchaseError(apiDb, domain, body)
          break

        case 'purchase.confirmation.expired':
          await handlePurchaseConfirmationExpired(apiDb, domain, body)
          break

        default:
          await handleGenericDomainUpdate(apiDb, domain, body)
      }

      await updateWebhookStatus(Query, recordId, 'COMPLETED')

      console.log(`Domain webhook processed successfully: ${eventType} for ${domainName}`)
    } catch (error) {
      console.error('Error processing domain webhook:', error)

      try {
        await updateWebhookStatus(Query, recordId, 'FAILED', error.message)
      } catch (statusError) {
        console.error('Failed to update webhook status:', statusError)
      }
    }
  }
}

async function updateWebhookStatus(Query, recordId, status, errorMessage = null) {
  const updateData = { status }
  if (errorMessage) {
    updateData.error = errorMessage
  }

  await Query({ tableName: 'WebhookRecords' })
    .where({ id: recordId })
    .update(updateData)
    .run()
}

async function handleDomainAdded(apiDb, domain, payload) {
  const status = mapPropagationStatusToDomainStatus(payload.propagation_status)

  const updateData = {
    updated_at: new Date(),
  }

  if (status) {
    updateData.status = status
  }

  const options = domain.options || {}
  options.entri = options.entri || {}

  options.entri = {
    ...options.entri,
    propagationStatus: payload.propagation_status,
    dkimStatus: payload.dkim_status,
    redirectionStatus: payload.redirection_status,
    setupType: payload.setup_type,
    secureStatus: payload.secure_status,
    powerStatus: payload.power_status,
    monitorStatus: payload.monitor_status,
    dmarcUpdated: payload.dmarc_updated,
    cnameTarget: payload.cname_target,
    lastWebhookId: payload.id,
    lastEventType: payload.type,
    lastUpdatedAt: new Date().toISOString(),
  }

  if (payload.data) {
    if (payload.data.records_propagated) {
      options.entri.recordsPropagated = payload.data.records_propagated
    }
    if (payload.data.records_non_propagated) {
      options.entri.recordsNonPropagated = payload.data.records_non_propagated
    }
  }

  updateData.options = options

  await apiDb
    .updateTable('Domains')
    .set(updateData)
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} updated with status ${status || 'unchanged'} based on propagation_status ${payload.propagation_status}`)
}

async function handleDomainPurchased(apiDb, domain, payload) {
  const options = domain.options || {}
  options.entri = options.entri || {}

  options.entri = {
    ...options.entri,
    purchased: true,
    purchasedDomains: payload.purchased_domains,
    freeDomain: payload.free_domain,
    lastWebhookId: payload.id,
    lastEventType: payload.type,
    lastUpdatedAt: new Date().toISOString(),
  }

  await apiDb
    .updateTable('Domains')
    .set({
      options,
      status: 'pending',
      updated_at: new Date(),
    })
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} marked as purchased`)
}

async function handleDomainPropagationTimeout(apiDb, domain, payload) {
  const options = domain.options || {}
  options.entri = options.entri || {}

  options.entri = {
    ...options.entri,
    propagationTimeout: true,
    lastWebhookId: payload.id,
    lastEventType: payload.type,
    lastUpdatedAt: new Date().toISOString(),
  }

  await apiDb
    .updateTable('Domains')
    .set({
      options,
      status: 'disconnected',
      updated_at: new Date(),
    })
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} marked as disconnected due to propagation timeout`)
}

async function handlePurchaseError(apiDb, domain, payload) {
  const options = domain.options || {}
  options.entri = options.entri || {}

  options.entri = {
    ...options.entri,
    purchaseError: true,
    lastWebhookId: payload.id,
    lastEventType: payload.type,
    lastUpdatedAt: new Date().toISOString(),
  }

  await apiDb
    .updateTable('Domains')
    .set({
      options,
      status: 'disconnected',
      updated_at: new Date(),
    })
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} marked as disconnected due to purchase error`)
}

async function handlePurchaseConfirmationExpired(apiDb, domain, payload) {
  const options = domain.options || {}
  options.entri = options.entri || {}

  options.entri = {
    ...options.entri,
    purchaseConfirmationExpired: true,
    lastWebhookId: payload.id,
    lastEventType: payload.type,
    lastUpdatedAt: new Date().toISOString(),
  }

  await apiDb
    .updateTable('Domains')
    .set({
      options,
      updated_at: new Date(),
    })
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} purchase confirmation expired`)
}

async function handleGenericDomainUpdate(apiDb, domain, payload) {
  const status = payload.propagation_status
    ? mapPropagationStatusToDomainStatus(payload.propagation_status)
    : null

  const options = domain.options || {}
  options.entri = options.entri || {}

  const entriUpdate = {}

  if (payload.propagation_status) entriUpdate.propagationStatus = payload.propagation_status
  if (payload.dkim_status) entriUpdate.dkimStatus = payload.dkim_status
  if (payload.redirection_status) entriUpdate.redirectionStatus = payload.redirection_status
  if (payload.setup_type) entriUpdate.setupType = payload.setup_type
  if (payload.secure_status) entriUpdate.secureStatus = payload.secure_status
  if (payload.power_status) entriUpdate.powerStatus = payload.power_status
  if (payload.monitor_status) entriUpdate.monitorStatus = payload.monitor_status
  if (payload.dmarc_updated) entriUpdate.dmarcUpdated = payload.dmarc_updated
  if (payload.cname_target) entriUpdate.cnameTarget = payload.cname_target
  if (payload.id) entriUpdate.lastWebhookId = payload.id
  if (payload.type) entriUpdate.lastEventType = payload.type

  entriUpdate.lastUpdatedAt = new Date().toISOString()

  if (payload.updated_objects) {
    entriUpdate.updatedFields = payload.updated_objects
  }

  options.entri = {
    ...options.entri,
    ...entriUpdate,
  }

  if (payload.data) {
    if (payload.data.records_propagated) {
      options.entri.recordsPropagated = payload.data.records_propagated
    }
    if (payload.data.records_non_propagated) {
      options.entri.recordsNonPropagated = payload.data.records_non_propagated
    }
  }

  const updateData = {
    options,
    updated_at: new Date(),
  }

  if (status) {
    updateData.status = status
  }

  await apiDb
    .updateTable('Domains')
    .set(updateData)
    .where('id', '=', domain.id)
    .execute()

  console.log(`Domain ${domain.name} generic update processed`)
}

function mapPropagationStatusToDomainStatus(propagationStatus) {
  switch (propagationStatus) {
    case 'success':
      return 'connected'
    case 'pending':
      return 'pending'
    case 'failed':
      return 'disconnected'
    default:
      return null
  }
}
