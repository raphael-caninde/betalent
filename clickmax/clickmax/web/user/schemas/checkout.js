import { z } from 'zod'

const CheckoutSchema = {
  payment: z.object({
    planId: z.string().min('1'),
    cardId: z.string().min('1'),
    installments: z.string(),
  })

}

export default CheckoutSchema
