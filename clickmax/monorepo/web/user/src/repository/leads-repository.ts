import { crmHttpClient } from '@/shared/api/http-client'

export const leadsRepository = {
  importLeads: async ({
    leadsCsv,
    tagIds = [],
    listIds = [],
  }: {
    leadsCsv: Blob
    tagIds?: string[]
    listIds?: string[]
  }) => {
    const formData = new FormData()
    const file = new File([leadsCsv], 'leads.csv', { type: leadsCsv.type || 'text/csv' })
    formData.append('leadsCsv', file)
    for (const id of tagIds) formData.append('tagIds', id)
    for (const id of listIds) formData.append('listIds', id)

    const response = await crmHttpClient.post('/leads/csv/import', formData)

    return response.data
  },
}
