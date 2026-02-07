import { captureException } from '@sentry/nextjs'
import { isAxiosError } from 'axios'
/* eslint-disable check-file/folder-naming-convention */
import type { GetServerSidePropsContext, InferGetServerSidePropsType } from 'next'
import { useEffect, useState } from 'react'
import { t } from 'try'
import { v4 as uuidv4 } from 'uuid'
import { OrderBumpCustom } from '@/entities/form/ui/custom/order-bump-custom'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { ConfigsProvider } from '@/shared/model/configs-context'
import { OrderBumpProvider } from '@/shared/model/order-bump-context'
import { PurchaseSummaryCustom } from '@/shared/ui/purchase-summary-custom'

function CheckoutSummaryPage({
  offerCheckout,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const [selectedInstallment, setSelectedInstallment] = useState<number | undefined>(1)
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
      id="summaryContainer"
      className={cn(
        'flex flex-col items-center justify-center bg-transparent px-4 shadow-background',
      )}
    >
      <OrderBumpProvider>
        <ConfigsProvider initialConfigs={offerCheckout?.configs}>
          <div className="hidden">
            <OrderBumpCustom
              offerCheckout={offerCheckout}
              selectedInstallment={Number(selectedInstallment)}
            />
          </div>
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
            selectedInstallment={offerCheckout.isRecurrent ? 0 : selectedInstallment}
            gracePeriod={offerCheckout?.methods.recurrence?.gracePeriod}
          />
        </ConfigsProvider>
      </OrderBumpProvider>
    </div>
  )
}

export default CheckoutSummaryPage

export async function getServerSideProps(
  context: GetServerSidePropsContext<{
    hash: string
    pageId: string
  }>,
) {
  if (!context.params?.hash)
    return {
      notFound: true,
    }

  const affiliateHashQuery = context.query?.a as string | undefined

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

  const affiliateHash = (!response.isAffiliationSuspended && affiliateHashQuery) || null

  return {
    props: {
      offerCheckout: response,
      offerHash: context.params?.hash,
      id: uuidv4(),
      ...(affiliateHash && { affiliateHash }),
    },
  }
}
