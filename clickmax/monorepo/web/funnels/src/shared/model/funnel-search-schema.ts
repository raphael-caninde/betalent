import { z } from 'zod'

export const funnelSearchSchema = z.object({
  projectSlug: z.string().catch(''),
  funnelPath: z.string().catch(''),
})

export const newPlatformSearchSchema = z.object({
  newPlatform: z.string().optional().catch(''),
})
