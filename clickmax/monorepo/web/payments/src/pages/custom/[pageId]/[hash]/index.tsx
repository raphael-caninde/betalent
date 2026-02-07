import { GoogleTagManager } from '@next/third-parties/google'
import { captureException } from '@sentry/nextjs'
import { isAxiosError } from 'axios'
/* eslint-disable check-file/folder-naming-convention */
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next'
import Head from 'next/head'
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3'
import { t } from 'try'
import { v4 as uuidv4 } from 'uuid'
import { RenderCheckoutCustom } from '@/features/checkout/ui/render-checkout-custom'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { ConfigsProvider } from '@/shared/model/configs-context'
import { OneClickBuyProvider } from '@/shared/model/oneclick-buy-context'
import { OrderBumpProvider } from '@/shared/model/order-bump-context'
import { ProductWarning } from '@/widgets/product-warning'
import { SellerWarning } from '@/widgets/seller-warning'

function CheckoutCustomPage({
  offerCheckout,
  offerHash,
  id,
  affiliateHash,
  currentPageId,
  currentPageUrl,
  createdLead,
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
      id="mainContainer"
      className={cn(
        'flex flex-col items-center justify-center bg-transparent px-4 pb-[74px] shadow-background',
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

      {offerCheckout.isSellerPending && <SellerWarning fullWidth />}
      {offerCheckout.isAnyOfferPending && <ProductWarning fullWidth />}

      <GoogleReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY || ''}>
        <OneClickBuyProvider isOneClickBuyInitial={offerCheckout?.oneClickBuy}>
          <OrderBumpProvider>
            <ConfigsProvider initialConfigs={offerCheckout.configs}>
              <RenderCheckoutCustom
                offerCheckout={offerCheckout}
                offerId={offerHash}
                id={id}
                affiliateHash={affiliateHash}
                currentPageId={currentPageId}
                currentPageUrl={currentPageUrl}
                createdLead={createdLead === 'true'}
              />
            </ConfigsProvider>
          </OrderBumpProvider>
        </OneClickBuyProvider>
      </GoogleReCaptchaProvider>
    </div>
  )
}

export default CheckoutCustomPage

export async function getServerSideProps(
  context: GetServerSidePropsContext<{
    hash: string
    pageId: string
  }>,
) {
  if (!context.params?.hash) return { notFound: true }

  const affiliateHashQuery = context.query?.a as string | undefined
  const currentPageId = context.query?.currentPageId as string | undefined
  const currentPageUrl = context.query?.currentPageUrl as string | undefined
  const createdLead = context.query?.createdLead as string | undefined

  const [ok, error, response] = await t(
    paymentsRepository.getOfferCheckout(
      {
        offer: context.params?.hash,
        pageId: context.params?.pageId,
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

  const affiliateHash = affiliateHashQuery ? affiliateHashQuery : null

  return {
    props: {
      offerCheckout: response,
      offerHash: context.params?.hash,
      id: uuidv4(),
      currentPageId: currentPageId ? currentPageId : null,
      currentPageUrl: currentPageUrl ? currentPageUrl : null,
      createdLead: createdLead ? createdLead : null,
      ...(affiliateHash && { affiliateHash }),
    },
  }
}
