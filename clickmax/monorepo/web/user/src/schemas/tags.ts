import { z } from 'zod'

const TagsSchema = {
  tags: z.object({
    name: z.string().min(1, 'name'),
    color: z.string().optional(),
  }),
}

export default TagsSchema
