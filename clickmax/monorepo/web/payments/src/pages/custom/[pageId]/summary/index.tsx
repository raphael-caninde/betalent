import { captureException } from '@sentry/nextjs'
/* eslint-disable check-file/folder-naming-convention */
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next'
import { useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { DemoProduct } from '@/shared/lib/constants/demo-product'
import { ConfigsProvider } from '@/shared/model/configs-context'
import { OrderBumpProvider } from '@/shared/model/order-bump-context'
import { PurchaseSummaryCustom } from '@/shared/ui/purchase-summary-custom'

function CheckoutDefaultPage({
  offerCheckout,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const [selectedInstallment, setSelectedInstallment] = useState<number | undefined>(undefined)
  const [totalValue, setTotalValue] = useState(0)

  if (typeof window !== 'undefined') {
    document.body.style.overflow = 'hidden'
    window.parent.postMessage(
      {
        summaryHeight: document.body.scrollHeight,
      },
      '*',
    )

    window.addEventListener('message', (event) => {
      if (event.data === 'preview') {
        window.location.reload()
      }
      if (event.data.action === 'selectedInstallmentSummary') {
        const { value } = event.data

        setSelectedInstallment(Number(value) || undefined)
      }
    })

    const container = document.getElementById('summaryContainer')

    if (container) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === container) {
            window.parent.postMessage(
              {
                summaryHeight: entry.target.scrollHeight,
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

  useEffect(() => {
    if (selectedInstallment === 1 && offerCheckout?.methods.credit.installments) {
      const value = offerCheckout?.methods.credit.installments.find(
        (install) => install.installment === 1,
      )
      if (value) {
        setTotalValue(value?.value * value?.installment || 0)
      }
    } else {
      const value = offerCheckout?.methods.credit.installments.find(
        (install) => install.installment === selectedInstallment,
      )
      if (value) {
        setTotalValue(value?.value * value?.installment || 0)
      }
    }
  }, [offerCheckout?.methods.credit.installments, selectedInstallment])

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center bg-transparent px-4 shadow-background',
      )}
    >
      <OrderBumpProvider>
        <ConfigsProvider initialConfigs={offerCheckout?.configs}>
          <PurchaseSummaryCustom
            name={offerCheckout?.name || ''}
            rate={0}
            shipping={0}
            discount={
              offerCheckout?.newPrice ? offerCheckout?.originalPrice - offerCheckout?.newPrice : 0
            }
            showDiscount
            newValue={offerCheckout?.newPrice}
            originalValue={offerCheckout.originalPrice}
            value={
              offerCheckout.isRecurrent
                ? offerCheckout?.newPrice || offerCheckout.originalPrice
                : totalValue
            }
            orderBump={offerCheckout?.orderBumps}
            selectedInstallment={selectedInstallment}
            gracePeriod={offerCheckout?.methods.recurrence?.gracePeriod}
          />
        </ConfigsProvider>
      </OrderBumpProvider>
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
