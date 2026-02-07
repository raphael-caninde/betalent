import type {
  GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem,
  GetOfferCheckout2xxOrderBumpsItem,
} from '@clickmax/payments-sdk'
import { formatCurrency } from '@/shared/lib/currency-formatter'

export function generateInstallments(
  installments: Array<GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem>,
  orderBumpSelected?: GetOfferCheckout2xxOrderBumpsItem[],
): Array<{ label: string; value: string }> {
  const installmentSums: { [key: number]: number } = {}

  if (orderBumpSelected) {
    for (const product of orderBumpSelected) {
      for (const { installment, value } of product.installments) {
        if (!installmentSums[installment]) {
          installmentSums[installment] = 0
        }
        installmentSums[installment] += value
      }
    }
  }

  return installments.map(({ installment, value }) => {
    const valueOrderBumpInstallment = installmentSums?.[installment]
      ? installmentSums[installment]
      : 0
    const installmentValue = (valueOrderBumpInstallment + value) / 100
    const label = `${installment}x de ${formatCurrency(installmentValue)}${installment > 1 ? ' *' : ''}`

    return { label, value: installment.toString() }
  })
}
