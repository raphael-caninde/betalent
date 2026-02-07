async function removeTagToLeads({ leadIds, tagId, ownerId }) {
  return await fetch(`${env.CLICKMAX_CRM_API_URL}/tags/${tagId}/remove/internal`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
      [env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
    },
    body: JSON.stringify({
      leadIds,
    }),
  }).then(response => response.json())
}

export { removeTagToLeads }
