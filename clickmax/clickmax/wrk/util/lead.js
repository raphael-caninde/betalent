async function getOrCreateLead({ lead, ownerId, tagNames }) {
  if (!lead) return

  return await fetch(`${env.CLICKMAX_CRM_API_URL}/leads/manual/tags/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
      [env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
    },
    body: JSON.stringify({
      tagNames,
      ownerId,
      lead,
    }),
  }).then(response => response.json())
}

async function updateLead({ ownerId, lead: { id, name, email, telephone } }) {
  return await fetch(`${env.CLICKMAX_CRM_API_URL}/leads/manual`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
      [env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
    },
    body: JSON.stringify({
      id,
      name,
      email,
      telephone,
    }),
  }).then(response => response.json())
}

export { getOrCreateLead, updateLead }
