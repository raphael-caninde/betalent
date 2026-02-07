import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'
/* eslint-disable check-file/folder-naming-convention */
import type { InferGetServerSidePropsType } from 'next'
import Head from 'next/head'
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3'
import { v4 as uuidv4 } from 'uuid'
import { CheckoutOneStep } from '@/features/checkout/ui/checkout-one-step'
import { cn } from '@/shared/lib/classnames'
import { ConfigsProvider } from '@/shared/model/configs-context'
import { OneClickBuyProvider } from '@/shared/model/oneclick-buy-context'
import { OrderBumpProvider } from '@/shared/model/order-bump-context'

function CheckoutDefaultPage({
  id,
  offerCheckout,
  offerHash,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  if (typeof window !== 'undefined') {
    document.body.style.overflow = 'hidden'
    window.parent.postMessage(
      {
        height: document.body.scrollHeight,
      },
      '*',
    )

    window.addEventListener('message', (event) => {
      if (event.data === 'preview') {
        window.location.reload()
      }
    })

    const container = document.getElementById('mainContainer')

    if (container) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === container) {
            window.parent.postMessage(
              {
                height: entry.target.scrollHeight,
              },
              '*',
            )
          }
        }
      })

      resizeObserver.observe(container)

      window.addEventListener('beforeunload', () => {
        resizeObserver.disconnect()
      })
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center bg-transparent px-4 pb-[74px] shadow-background',
      )}
    >
      {offerCheckout && (
        <Head>
          <title>Checkout - {offerCheckout.name}</title>
          <meta name="description" content={offerCheckout.name} />
          <meta property="og:title" content={offerCheckout.name} />
          <meta property="og:description" content={offerCheckout.name} />
          <meta property="og:image" content={offerCheckout.thumbnailImage} />
        </Head>
      )}

      <GoogleReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY || ''}>
        <OneClickBuyProvider>
          <ConfigsProvider initialConfigs={offerCheckout?.configs}>
            <OrderBumpProvider>
              <CheckoutOneStep
                offerCheckout={offerCheckout}
                offerId={offerHash}
                id={id}
                createdLead={false}
              />
            </OrderBumpProvider>
          </ConfigsProvider>
        </OneClickBuyProvider>
      </GoogleReCaptchaProvider>
    </div>
  )
}

export default CheckoutDefaultPage

export function getServerSideProps() {
  return {
    props: {
      offerCheckout: null as GetOfferCheckout2xx | null,
      offerHash: '',
      id: uuidv4(),
    },
  }
}
