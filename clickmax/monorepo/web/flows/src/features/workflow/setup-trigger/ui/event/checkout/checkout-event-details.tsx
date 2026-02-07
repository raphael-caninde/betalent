import { Trans } from 'react-i18next'
import { SelectTransactionType } from '@/entities/payment/ui/select-transaction-type'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { TransactionType } from '@/entities/workflow/lib/step-helpers/trigger'
import {
  isTransactionCheckoutEventStep,
  type TriggerEventCheckoutStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { DetailsStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { DrawerSelectProductOffer } from '@/features/workflow/drawers-detalis/ui/drawer-select-product-offer'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'
import { SheetLabel } from '@/shared/ui/sheet'

export function CheckoutEventDetails({ step }: DetailsStepDrawer<TriggerEventCheckoutStep>) {
  const { updateTriggerStep, getProjectSlug } = useWorkflowStep()
  const { data: flow } = useGetWorkflowQuery()
  const projectId = flow?.projectId

  const metadata = getStepMetadata(step)
  function handleChangeProduct(productId: string) {
    updateTriggerStep(step.id, {
      meta: { data: { productId } },
      triggerEventMatch: { offerId: '' },
    })
  }

  const selectedOfferId = step?.triggerEventMatch?.offerId
  function handleChangeOffer(offerId: string) {
    updateTriggerStep(step.id, { triggerEventMatch: { offerId } })
  }

  const isTransactionEvent = isTransactionCheckoutEventStep(step)
  const selectedType = isTransactionEvent ? step?.triggerEventMatch?.type : undefined
  function handleChangeType(type: TransactionType) {
    updateTriggerStep(step.id, { triggerEventMatch: { type } })
  }

  const projectSlug = getProjectSlug()

  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.event.checkoutEvents')

  return (
    <div className="space-y-8">
      {isTransactionEvent ? (
        <div>
          <SheetLabel>{t('transactionTypeLabel')}</SheetLabel>

          <SelectTransactionType defaultValue={selectedType} onValueChange={handleChangeType} />
        </div>
      ) : null}

      <DrawerSelectProductOffer
        productLabel={t('productLabel')}
        projectId={projectId}
        productId={metadata?.productId}
        onProductChange={handleChangeProduct}
        productLink={
          <p className="font-medium text-gray-600 text-xs">
            <Trans
              t={t}
              i18nKey="productLink_Trans"
              components={{
                Link: (
                  <AppLink
                    href={`/projects/${projectSlug}/edit/dashboard`}
                    className="font-semibold text-primary-800"
                  />
                ),
              }}
            />
          </p>
        }
        offerLabel={t('offerLabel')}
        offerId={selectedOfferId}
        onOfferChange={handleChangeOffer}
        offerLink={
          <p className="font-medium text-gray-600 text-xs">
            <Trans
              t={t}
              i18nKey="offerLink_Trans"
              components={{
                Link: (
                  <AppLink
                    href={`/projects/${projectSlug}/edit/dashboard`}
                    className="font-semibold text-primary-800"
                  />
                ),
              }}
            />
          </p>
        }
      />
    </div>
  )
}
