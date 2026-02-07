import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import type { ReactNode } from 'react'
import {
  type ImportFlowStepType,
  isInvalidImportData,
} from '@/entities/workflow/lib/import/import-helpers'
import { useImportFlowMutation } from '@/entities/workflow/model/hooks/use-import-workflow-mutation'
import { RequiredActions } from '@/entities/workflow/ui/import-flow'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowSteps } from '@/features/workflow/import-flow/model/use-import-flow-steps'
import { NameStep } from '@/features/workflow/import-flow/ui/steps/name-step'
import { SelectEmailStep } from '@/features/workflow/import-flow/ui/steps/select-email-step'
import { SelectListStep } from '@/features/workflow/import-flow/ui/steps/select-list-step'
import { SelectPageFunnelStep } from '@/features/workflow/import-flow/ui/steps/select-page-funnel-step'
import { SelectProductOfferStep } from '@/features/workflow/import-flow/ui/steps/select-product-offer-step'
import { SelectProjectStep } from '@/features/workflow/import-flow/ui/steps/select-project-step'
import { SelectTagListStep } from '@/features/workflow/import-flow/ui/steps/select-tag-list-step'
import { SelectTagStep } from '@/features/workflow/import-flow/ui/steps/select-tag-step'
import { SelectTelegramStep } from '@/features/workflow/import-flow/ui/steps/select-telegram-step'
import { SelectWhatsappStep } from '@/features/workflow/import-flow/ui/steps/select-whatsapp-step'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

export interface ImportFlowStepsModalProps {
  flowId: string
}

const StepsMap = {
  email: SelectEmailStep,
  telegram: SelectTelegramStep,
  list: SelectListStep,
  name: NameStep,
  project: SelectProjectStep,
  tag: SelectTagStep,
  whatsapp: SelectWhatsappStep,
  pageFunnel: SelectPageFunnelStep,
  productOffer: SelectProductOfferStep,
  tagList: SelectTagListStep,
} satisfies {
  [T in ImportFlowStepType]: (props: ImportStepProps<T>) => ReactNode
}

export const ImportFlowStepsModal = NiceModal.create(({ flowId }: ImportFlowStepsModalProps) => {
  const { visible, remove } = useModal()
  const { index, totalSteps, currentStep, prevStep, nextStep, getImportFlowBody } =
    useImportFlowSteps()
  const { isPending, mutate } = useImportFlowMutation({ flowId })

  function handleGoBack() {
    if (index === 0) remove()
    else prevStep()
  }

  function handleNext() {
    if (index === totalSteps - 1) {
      const body = getImportFlowBody()

      return mutate(body, {
        onSuccess: () => {
          remove()
          window.top?.postMessage('cm-workflow-builder/imported', '*')
        },
      })
    }

    nextStep()
  }

  const isLastStep = index === totalSteps - 1

  const CurrentStep = StepsMap[currentStep.type] as (props: ImportStepProps) => ReactNode

  const { t } = useLocalTranslation('workflowFeatures.importFlow')

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex h-[90vh] w-full max-w-[640px] gap-4 overflow-y-scroll [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-full flex-col gap-4">
            <button type="button" onClick={remove} className="self-end">
              <Icons.Close className="stroke-[#989ea4]" />
            </button>
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {t('title')}
            </Modal.Title>
            <tr className="h-[1px] w-full bg-[#000]/10" />
          </div>

          <RequiredActions goBack={handleGoBack} index={index} totalSteps={totalSteps} />
          <div className="scrollbar-width:thin flex w-full flex-1 overflow-y-scroll [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar]:w-2">
            <CurrentStep type={currentStep.type} index={index} />
          </div>

          <Modal.Action className="w-full">
            <Button
              className="max-w-full"
              size="large"
              disabled={isInvalidImportData(currentStep)}
              isLoading={isPending}
              onClick={handleNext}
            >
              {t(isLastStep ? 'steps.finish' : 'steps.continue')}
            </Button>
          </Modal.Action>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
