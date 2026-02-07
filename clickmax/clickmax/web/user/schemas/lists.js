import { z } from 'zod'

const createMessageSchema = z.object({
  project: z
    .object({ id: z.string().uuid(), slug: z.string() }, { message: 'project' })
    .passthrough(),
  messageName: z.string().min(1, 'messageName'),
})

const ListsSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
    description: z.string().optional(),
    // projects: z.string().optional(),
    // tags: z.string().optional(),
  }),
  edit: z.object({
    name: z.string().min('1', 'name'),
    description: z.string().optional(),
  }),
  applyLeads: z.object({
    listData: z.object().optional,
  }),
  createMessage: z.discriminatedUnion('type', [
    createMessageSchema.extend({ type: z.literal('automation') }),
    createMessageSchema.extend({
      type: z.literal('single'),
      messageType: z.enum(['whatsapp', 'telegram', 'email'], { message: 'messageType' }),
    }),
  ]),
}

export default ListsSchema
