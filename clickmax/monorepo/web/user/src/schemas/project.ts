import { z } from 'zod'

const ProjectSchema = {
  create: z.object({
    name: z.string(),
  }),
  config: z.object({
    name: z.string(),
    description: z.string().optional(),
    link: z.string().optional(),
    affiliateName: z.string().optional(),
    affiliateCode: z.string().optional(),
  }),
  addFunnel: z.object({
    funnelIds: z.array(z.string()),
    includeProducts: z.boolean().optional(),
  }),
  entity: z.object({
    selectedIds: z.array(z.string()),
    includeProducts: z.boolean().optional(),
  }),
  edit: z.object({
    name: z.string(),
  }),
}

export default ProjectSchema

export type ProjectSchemaType = z.infer<typeof ProjectSchema.create>
export type ProjectConfigSchemaType = z.infer<typeof ProjectSchema.config>
export type ProjectAddFunnelSchemaType = z.infer<typeof ProjectSchema.addFunnel>
export type ProjectEntitySchemaType = z.infer<typeof ProjectSchema.entity>
