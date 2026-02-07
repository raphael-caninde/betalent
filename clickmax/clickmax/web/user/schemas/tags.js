import { z } from 'zod'

const TagsSchema = {
  tags: z.object({
    name: z.string().min('1', 'name'),
    color: z.string().min('6', 'color')
  })
}

export default TagsSchema
