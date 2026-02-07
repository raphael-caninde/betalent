import { Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Page } from '@/entities/page/model/page-contracts'
import type { PreSelectedFilterType } from '@/entities/page/model/template-contracts'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { useListTemplatesQuery } from '@/entities/page/model/use-list-templates-query'
import { RestrictedTemplateModal } from '@/entities/page/ui/restricted-template-modal'
import { TemplateSelector } from '@/entities/page/ui/template-selector'
import { useListInternalProductsQuery } from '@/shared/model/use-list-internal-products.query'
import { useUserQuery } from '@/shared/model/use-user-query'
import { ArrowLeft, CloseModal } from '@/shared/ui/icons'
import { Spinner } from '@/shared/ui/spinner'

interface TemplateModalProps {
  form: ({
    template,
    close,
    onBack,
  }: {
    template: Page | undefined | null
    close: () => void
    onBack: () => void
    resolve: (args?: unknown) => void
  }) => React.JSX.Element
  title: string
  preSelectedFilter?: PreSelectedFilterType
  showBlankPage: boolean
  replacedPageId?: string
}

export function TemplateModal({
  form,
  title,
  preSelectedFilter,
  showBlankPage,
}: TemplateModalProps) {
  const Form = form
  const { visible, remove, resolve } = useModal()

  const [step, setStep] = useState<'selector' | 'form'>('selector')
  const [selectedTemplate, setSelectedTemplate] = useState<Page | undefined | null>(undefined)

  const { t } = useTranslation()
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })
  const templateTranslations = t('templateForm', { returnObjects: true })

  const { isLoading } = useListTemplatesQuery({})
  const { data: user } = useUserQuery()
  const { data: page } = useGetPageDetailsQuery(selectedTemplate?.id)
  const { data: internalProducts } = useListInternalProductsQuery()

  function handleSelectNewBlankPage() {
    setStep('form')
  }

  function handleBackToTemplateSelector() {
    setStep('selector')
    setSelectedTemplate(null)
  }

  function handleSelectTemplate(template: Page | null) {
    setSelectedTemplate(template)
  }

  const Component = {
    selector: (
      <>
        <Modal.Title className="flex w-full flex-col gap-2 border-[#00000014] border-b pb-6">
          <div className="flex w-full items-center justify-between">
            <h1 className="text-left font-bold font-plus-jakarta-sans text-[20px] text-neutral-ultra-dark leading-[120%] tracking-[-0.16px]">
              {title}
            </h1>
            <button type="button" onClick={() => remove()}>
              <CloseModal className="text-neutral-base" />
            </button>
          </div>
          <h4 className="text-left font-inter font-normal text-[12px] text-base text-neutral-dark leading-[140%]">
            {templateSelectorTranslations.title}
          </h4>
        </Modal.Title>

        <TemplateSelector
          showBlankPage={showBlankPage}
          preSelectedFilter={preSelectedFilter}
          onNewBlankPage={handleSelectNewBlankPage}
          onSelect={handleSelectTemplate}
          visible={visible}
        />
      </>
    ),
    form: (
      <>
        <Modal.Title className="flex w-full flex-col gap-4 border-[#00000014] border-b pb-6">
          <div className="flex w-full items-center justify-between">
            <button
              type="button"
              onClick={handleBackToTemplateSelector}
              className="flex cursor-pointer items-center gap-1"
            >
              <ArrowLeft className="stroke-neutral-base" width={16} height={16} />

              <span className="font-normal text-neutral-base text-xs leading-[150%]">
                {templateTranslations.back}
              </span>
            </button>

            <button type="button" onClick={() => remove()}>
              <CloseModal className="text-neutral-base" />
            </button>
          </div>

          <h1 className="text-left font-bold font-plus-jakarta-sans text-[24px] text-neutral-ultra-dark leading-[120%] tracking-[-0.12px]">
            {templateTranslations.title}
          </h1>
        </Modal.Title>

        <Form
          template={selectedTemplate}
          close={remove}
          onBack={handleBackToTemplateSelector}
          resolve={resolve}
        />
      </>
    ),
  }[step]

  useEffect(() => {
    if (!selectedTemplate || !page) return

    const category = selectedTemplate.category
    const isTemplateBasic = !category || category === 'basic'
    const isTemplatePremium = category === 'premium'
    const isTemplateSpecial = category === 'special'

    const linkedOffer = internalProducts?.find((product) => product.id === page?.productIds?.[0])

    const premiumPlans = ['teams', 'business', 'enterprise']

    const hasAccessToPremium =
      isTemplatePremium &&
      (premiumPlans.includes(user?.access.mainPlanType || '') || user?.access.legacy)

    const hasAccessToSpecial =
      isTemplateSpecial &&
      page?.productIds &&
      page?.productIds.length > 0 &&
      linkedOffer?.id === user?.access.productId

    const canUseTemplate = isTemplateBasic || hasAccessToPremium || hasAccessToSpecial

    if (canUseTemplate) {
      setStep('form')
    } else {
      void NiceModal.show(RestrictedTemplateModal, {
        template: selectedTemplate,
        linkedOffer: linkedOffer?.name ?? '',
        onSelectTemplate: handleSelectTemplate,
      })
    }
  }, [selectedTemplate, page, user, internalProducts])

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay onClick={remove} />
        <Modal.Content
          className={
            'mx-4 h-[820px] w-full max-w-[1215px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-10 transition-all'
          }
        >
          {isLoading ? (
            <div className="flex h-full w-full items-center justify-center">
              <Spinner />
            </div>
          ) : (
            Component
          )}
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
