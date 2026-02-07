import { z } from 'zod'

const SalesSchema = {
  withdraw: z.object({
    value: z.number().min('1', 'value')
  })
}

export default SalesSchema
