import { DrawerSelectProductOffer } from '@/features/workflow/drawers-detalis/ui/drawer-select-product-offer'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'

export function SelectProductOfferStep(props: ImportStepProps<'productOffer'>) {
  const {
    importStep,
    importSteps,
    setData,
    updateWorkflow,
    workflowActions: { updateTriggerStep },
  } = useImportFlowStepData(props)

  const projectStep = importSteps.find((s) => s.type === 'project')

  if (!projectStep) throw Error('Project step not found')

  const { projectId, projectSlug } = projectStep.data

  function handleSelectProduct(productId: string) {
    setData({ productId, offerId: '' })
  }

  function handleSelectOffer(offerId: string) {
    setData({ offerId, productId })
    updateWorkflow((step) =>
      updateTriggerStep(step.id, {
        triggerEventMatch: { offerId },
        meta: { data: { productId } },
      }),
    )
  }

  const { productId, offerId } = importStep.data

  const { t } = useLocalTranslation('workflowFeatures.importFlow.productOffer')

  return (
    <DrawerSelectProductOffer
      productLabel={t('productLabel')}
      projectId={projectId}
      productId={productId}
      onProductChange={handleSelectProduct}
      productLink={
        <p className="font-medium text-gray-600 text-xs">
          {t('productDescription')}
          <AppLink
            href={`/projects/${projectSlug}/edit/dashboard`}
            className="font-semibold text-sky-500"
          >
            {t('productLink')}
          </AppLink>
        </p>
      }
      offerLabel={t('offerLabel')}
      offerId={offerId}
      onOfferChange={handleSelectOffer}
      offerLink={
        <p className="font-medium text-gray-600 text-xs">
          {t('offerDescription')}
          <AppLink
            href={`/projects/${projectSlug}/edit/dashboard`}
            className="font-semibold text-sky-500"
          >
            {t('offerLink')}
          </AppLink>
        </p>
      }
    />
  )
}
