import { useCallback } from 'react'
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout
} from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'

import { globalActions } from '@/store'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_CLICKMAX_STRIPE_PRIVATE_KEY)

export default function Body () {
  const fetchClientSecret = useCallback(async () => {
    const result = await globalActions.seller.createCheckout()

    return result.clientSecret
  }, [])

  const options = { fetchClientSecret }

  return (
    <div className="flex w-full md:w-2/5 h-full pb-5 bg-white overflow-y-auto md:overflow-y-scroll" id="checkout">
      <EmbeddedCheckoutProvider
        stripe={stripePromise}
        options={options}
      >
        <EmbeddedCheckout className="flex w-full" />
      </EmbeddedCheckoutProvider>
    </div>
  )
}
