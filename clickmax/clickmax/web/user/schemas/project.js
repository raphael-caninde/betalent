import { ProjectsApi } from '@/api'
import { z } from 'zod'

const ProjectSchema = {
  create: z.object({
    name: z.string().min('1', 'name').superRefine(async (name, ctx) => {
      const data = await ProjectsApi.verifyName(name)

      if (data.error) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'duplicateProject' })
      }
    })
  }),
  edit: z.object({
    name: z.string().min('1', 'name')
  })
}

export default ProjectSchema
