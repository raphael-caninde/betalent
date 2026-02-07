import type { TransactionSchema } from '@clickmax/models/payments'
import type { Static } from '@sinclair/typebox'

export const formatPaymentMethod = (method: Static<typeof TransactionSchema>['type']) => {
  switch (method) {
    case 'credit':
      return 'Cartão'
    case 'boleto':
      return 'Boleto'
    case 'pix':
      return 'Pix'
    default:
      return method
  }
}
