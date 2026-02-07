import { z } from 'zod'

const CampaignSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
    projectId: z.string({
      required_error: 'project'
    }),
  })
}

export default CampaignSchema
