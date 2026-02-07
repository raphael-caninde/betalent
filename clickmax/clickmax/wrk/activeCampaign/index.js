import { httpErrors } from '@fastify/sensible'

export default async(Query, outgoing, body, headers) => {
  switch (outgoing.trigger) {
    case 'TAG_ADDED': {
      const [leadId, tagId] = await Promise.all([
        getOrCreateLead(outgoing, body),
        getOrCreateTag(outgoing, body),
      ])

      body = {
        contactTag: {
          contact: leadId,
          tag: tagId,
        },
      }
      headers = {
        ...headers,
        'Api-Token': outgoing.api_tokens.api_key,
      }
      break
    }
    case 'TAG_REMOVED': {
      const [leadId, tagId] = await Promise.all([
        getOrCreateLead(outgoing, body),
        getTag(outgoing, body),
      ])

      const contactTagId = await getContactTags(outgoing, leadId, tagId)
      await updateOutgoingUrlToRemoveTag(Query, outgoing, contactTagId)

      body = {
        outgoing_method: 'DELETE',
        contactTag: {
          contact: leadId,
          tag: tagId,
          id: contactTagId,
        },
      }
      headers = {
        ...headers,
        'Api-Token': outgoing.api_tokens.api_key,
      }
      break
    }
    case 'LEAD_CREATED': {
      headers = {
        ...headers,
        'Api-Token': outgoing.api_tokens.api_key,
      }

      if ((outgoing.configs?.clickmax?.funnelId === body.funnelId) && outgoing.configs?.activeCampaign?.listId) {
        const [leadId] = await Promise.all([
          getOrCreateLead(outgoing, body),
          updateOutgoingUrlToCreateLeadAndAddToList(Query, outgoing, 'contactLists'),
        ])

        body = {
          contactList: {
            list: outgoing.configs.activeCampaign.listId,
            contact: leadId,
            status: 1,
          },
        }
      } else {
        await updateOutgoingUrlToCreateLeadAndAddToList(Query, outgoing, 'contact/sync')
        const { firstName, lastName } = splitName(body.fullname)

        body = {
          contact: {
            email: body.email,
            firstName,
            lastName,
            phone: body.telephone || '',
          },
        }
      }
      break
    }
  }

  return { body, headers }
}

async function getOrCreateTag(outgoing, body) {
  const baseUrl = outgoing.url.replace(/contactTags(\/\d+)?$/, 'tags')
  const apiToken = outgoing.api_tokens.api_key
  const headers = { 'Api-Token': apiToken, 'Content-Type': 'application/json' }

  const response = await fetch(`${baseUrl}?filters[search][eq]=${encodeURIComponent(body.nameTag)}`, {
    method: 'GET',
    headers,
  })

  const tag = await response.json()

  if (tag.tags && tag.tags.length >= 1) {
    return tag.tags[0].id
  }

  const createResponse = await fetch(baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      tag: {
        tag: body.nameTag,
        tagType: 'contact',
      },
    }),
  })

  const newTag = await createResponse.json()

  if (!newTag.tag || !newTag.tag.id) {
    throw httpErrors.badRequest('Failure to create a new tag')
  }

  return newTag.tag.id
}

async function getTag(outgoing, body) {
  const baseUrl = outgoing.url.replace(/contactTags(\/\d+)?$/, 'tags')
  const apiToken = outgoing.api_tokens.api_key
  const headers = { 'Api-Token': apiToken, 'Content-Type': 'application/json' }

  const response = await fetch(`${baseUrl}?filters[search][eq]=${encodeURIComponent(body.nameTag)}`, {
    method: 'GET',
    headers,
  })

  const tag = await response.json()

  if (tag.tags && tag.tags.length >= 1) {
    return tag.tags[0].id
  }

  throw httpErrors.notFound('Tag not found')
}

async function getContactTags(outgoing, contactId, tagId) {
  const baseUrl = outgoing.url.replace(/contactTags(\/\d+)?$/, `contacts/${contactId}/contactTags`)
  const apiToken = outgoing.api_tokens.api_key
  const headers = { 'Api-Token': apiToken, 'Content-Type': 'application/json' }

  const response = await fetch(baseUrl, {
    method: 'GET',
    headers,
  })

  const contactTags = await response.json()

  if (contactTags.contactTags && contactTags.contactTags.length >= 1) {
    return contactTags.contactTags.filter(contact => contact.tag === tagId)[0].id
  }

  throw httpErrors.notFound('Contact Tag not found')
}

async function updateOutgoingUrlToRemoveTag(Query, outgoing, contactTagId = null) {
  const baseUrl = outgoing.url.includes('/contactTags/')
    ? outgoing.url.substring(0, outgoing.url.lastIndexOf('/contactTags/') + '/contactTags'.length)
    : outgoing.url

  const newUrl = contactTagId
    ? `${baseUrl}/${contactTagId}`
    : baseUrl

  if (newUrl !== outgoing.url) {
    try {
      await new Query({ tableName: 'Outgoings', deletedAt: 'deleted_at' })
        .where({ id: outgoing.id })
        .update({
          url: newUrl,
        })
        .run()

      outgoing.url = newUrl

      return { success: true, url: newUrl }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  return { success: true, url: newUrl, message: 'URL already updated' }
}

function splitName(name) {
  const nameParts = (name || '').split(' ')
  const firstName = nameParts[0] || ''
  const lastName = nameParts.slice(1).join(' ') || ''
  return { firstName, lastName }
}

async function getOrCreateLead(outgoing, body) {
  const domainMatch = outgoing.url.match(/(https?:\/\/[^\/]+\/api\/3)/)
  const baseDomain = domainMatch ? domainMatch[1] : ''
  const baseUrl = `${baseDomain}/contact/sync`

  const apiToken = outgoing.api_tokens.api_key
  const headers = { 'Api-Token': apiToken, 'Content-Type': 'application/json' }

  const { firstName, lastName } = splitName(body.name || body.fullname)

  const createResponse = await fetch(baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      contact: {
        email: body.email,
        firstName,
        lastName,
        phone: body.telephone || '',
      },
    }),
  })

  const newLead = await createResponse.json()

  if (!newLead.contact || !newLead.contact.id) {
    throw httpErrors.badRequest('Failure to create a new lead')
  }

  return newLead.contact.id
}

async function updateOutgoingUrlToCreateLeadAndAddToList(Query, outgoing, path) {
  const domainMatch = outgoing.url.match(/(https?:\/\/[^\/]+\/api\/3)/)
  const baseDomain = domainMatch ? domainMatch[1] : ''

  const newUrl = `${baseDomain}/${path}`

  if (newUrl !== outgoing.url) {
    try {
      await new Query({ tableName: 'Outgoings', deletedAt: 'deleted_at' })
        .where({ id: outgoing.id })
        .update({
          url: newUrl,
        })
        .run()

      outgoing.url = newUrl

      return { success: true, url: newUrl }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  return { success: true, url: newUrl, message: 'URL already updated' }
}
