import { Barcode, CreditCard, Pix } from '@/shared/ui/icons'

export function getPaymentIcon(paymentType: string, width?: number) {
  const iconWidth = width ?? 21

  switch (paymentType) {
    case 'credit_card':
      return <CreditCard className="text-neutral-900" width={iconWidth} height={iconWidth} />
    case 'pix':
      return <Pix className="text-neutral-900" width={iconWidth} height={iconWidth} />
    case 'barcode':
      return <Barcode className="text-neutral-900" width={iconWidth} height={iconWidth} />
    case 'credit':
      return <CreditCard className="text-neutral-900" width={iconWidth} height={iconWidth} />
    case 'boleto':
      return <Barcode className="text-neutral-900" width={iconWidth} height={iconWidth} />

    default:
      return <CreditCard className="text-neutral-900" width={iconWidth} height={iconWidth} />
  }
}
