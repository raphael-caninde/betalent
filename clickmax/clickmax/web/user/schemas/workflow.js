import { z } from 'zod'

const WorkflowSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
  }),
  createTemplate: z.object({
    name: z.string().min('1', 'name'),
    goal: z.string().min('1', 'goal'),
    category: z.string().min('1', 'category'),
    icon: z.string().min('1', 'icon'),
    useCases: z.string().optional().nullable(),
  }),
}

export default WorkflowSchema
