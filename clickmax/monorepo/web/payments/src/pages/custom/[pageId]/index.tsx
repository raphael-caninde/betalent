import { captureException } from '@sentry/nextjs'
/* eslint-disable check-file/folder-naming-convention */
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next'
import Head from 'next/head'
import { v4 as uuidv4 } from 'uuid'
import { RenderCheckoutCustom } from '@/features/checkout/ui/render-checkout-custom'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { DemoProduct } from '@/shared/lib/constants/demo-product'
import { ConfigsProvider } from '@/shared/model/configs-context'
import { OneClickBuyProvider } from '@/shared/model/oneclick-buy-context'
import { OrderBumpProvider } from '@/shared/model/order-bump-context'

function CheckoutDefaultPage({
  offerCheckout,
  offerHash,
  id,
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
      {offerCheckout && (
        <Head>
          <title>Checkout - {offerCheckout.name}</title>
          <meta name="description" content={offerCheckout.name} />
          <meta property="og:title" content={offerCheckout.name} />
          <meta property="og:description" content={offerCheckout.name} />
          <meta property="og:image" content={offerCheckout.thumbnailImage} />
        </Head>
      )}

      <OneClickBuyProvider isOneClickBuyInitial={offerCheckout?.oneClickBuy}>
        <OrderBumpProvider>
          <ConfigsProvider initialConfigs={offerCheckout?.configs}>
            <RenderCheckoutCustom
              offerCheckout={offerCheckout}
              offerId={offerHash}
              id={id}
              createdLead={false}
            />
          </ConfigsProvider>
        </OrderBumpProvider>
      </OneClickBuyProvider>
    </div>
  )
}

export default CheckoutDefaultPage

export async function getServerSideProps(
  context: GetServerSidePropsContext<{
    hash: string
    pageId: string
  }>,
) {
  try {
    if (!context.params?.pageId) return { notFound: true }

    let offerCheckoutMock = {
      ...DemoProduct,
    }

    await paymentsRepository
      .getCustomCheckoutConfigs(
        {
          pageId: context.params?.pageId,
        },
        { headers: { Cookie: context.req.headers.cookie } },
      )
      .then((res) => {
        offerCheckoutMock = {
          ...offerCheckoutMock,
          configs: res.configs,
        }
      })
      .catch(() => {})

    return {
      props: {
        offerCheckout: offerCheckoutMock,
        offerHash: '',
        id: uuidv4(),
        ...(context.query?.a && { affiliateHash: context.query.a as string }),
      },
    }
  } catch (error) {
    captureException(error)
    return { notFound: true }
  }
}
