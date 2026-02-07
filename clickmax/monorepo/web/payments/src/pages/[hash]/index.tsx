/* eslint-disable check-file/folder-naming-convention */

import { GoogleTagManager } from '@next/third-parties/google'
import { captureException } from '@sentry/nextjs'
import { isAxiosError } from 'axios'
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next'
import Head from 'next/head'
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3'
import { t } from 'try'
import { v4 as uuidv4 } from 'uuid'
import { CheckoutDesktop } from '@/features/checkout/ui/checkout-desktop'
import { CheckoutMobile } from '@/features/checkout/ui/checkout-mobile'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { OneClickBuyProvider } from '@/shared/model/oneclick-buy-context'
import { Footer } from '@/widgets/footer'
import { ProductWarning } from '@/widgets/product-warning'
import { SellerWarning } from '@/widgets/seller-warning'

function CheckoutDefaultPage({
  offerCheckout,
  offerHash,
  id,
  affiliateHash,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const currentPageUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center bg-background px-4 shadow-background',
      )}
    >
      <Head>
        <title>{`Checkout - ${offerCheckout.name}`}</title>
        <meta name="description" content={offerCheckout.name} />
        <meta property="og:title" content={offerCheckout.name} />
        <meta property="og:description" content={offerCheckout.name} />
        <meta property="og:image" content={offerCheckout.thumbnailImage} />
      </Head>

      <GoogleTagManager gtmId="GTM-KFFQSWZC" />
      {offerCheckout.isSellerPending && <SellerWarning />}
      {offerCheckout.isAnyOfferPending && <ProductWarning />}

      <GoogleReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY || ''}>
        <OneClickBuyProvider isOneClickBuyInitial={offerCheckout?.oneClickBuy}>
          <CheckoutDesktop
            offerCheckout={offerCheckout}
            offerId={offerHash}
            id={id}
            affiliateHash={affiliateHash}
            currentPageUrl={currentPageUrl}
          />
          <CheckoutMobile
            offerCheckout={offerCheckout}
            offerId={offerHash}
            id={id}
            affiliateHash={affiliateHash}
            currentPageUrl={currentPageUrl}
          />
        </OneClickBuyProvider>
      </GoogleReCaptchaProvider>

      <Footer />
    </div>
  )
}

export default CheckoutDefaultPage

export async function getServerSideProps(
  context: GetServerSidePropsContext<{
    hash: string
  }>,
) {
  if (!context.params?.hash) return { notFound: true }

  const affiliateHashQuery = context.query?.a as string | undefined

  const [ok, error, response] = await t(
    paymentsRepository.getOfferCheckout(
      {
        offer: context.params?.hash,
        affiliateHash: affiliateHashQuery,
      },
      { headers: { Cookie: context.req.headers.cookie } },
    ),
  )

  if (!ok) {
    // Handle 404 and network errors without logging
    if (isAxiosError(error) && (!error.response || error.response.status === 404)) {
      return { notFound: true }
    }

    // Log other errors before returning notFound
    captureException(error)
    return { notFound: true }
  }

  const affiliateHash = response.isAffiliationSuspended ? null : affiliateHashQuery || null

  return {
    props: {
      offerCheckout: response,
      offerHash: context.params?.hash,
      id: uuidv4(),
      ...(affiliateHash && { affiliateHash }),
    },
  }
}
