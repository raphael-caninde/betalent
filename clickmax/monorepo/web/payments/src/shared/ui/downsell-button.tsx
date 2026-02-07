import type { GetOfferCheckout2xxConfigs } from '@clickmax/payments-sdk'
import { useRouter } from 'next/router'
import { cn } from '../lib/classnames'

type DownSellButtonProps = {
  configs: GetOfferCheckout2xxConfigs
  className?: string
}

export const DownSellButton = ({ configs, className = '' }: DownSellButtonProps) => {
  const router = useRouter()
  const { downsellRedirectUrl } = router.query

  const shouldDownsellLink = () => {
    if (window) {
      window.parent.postMessage(
        {
          shouldDownSellRedirect: true,
        },
        '*',
      )
    }
  }

  if (!(downsellRedirectUrl && configs.buttons.downsell.show)) {
    return null
  }

  return (
    <button
      type="button"
      className={cn(
        'mb-2 w-full text-center font-manrope font-semibold text-[16px] leading-[120%] underline',
        className,
      )}
      style={{
        color: configs.general.typography.color,
      }}
      onClick={() => {
        shouldDownsellLink()
      }}
    >
      {configs.buttons.downsell.text}
    </button>
  )
}
