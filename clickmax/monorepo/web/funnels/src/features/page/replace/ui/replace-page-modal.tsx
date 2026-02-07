import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import type { PreSelectedFilterType } from '@/entities/page/model/template-contracts'
import { TemplateModal } from '@/entities/page/ui/template-modal'
import { ReplacePageForm } from './replace-page-form.jsx'

interface ReplacePageModalProps {
  pageId: string
  pageType: string
}

export const ReplacePageModal = NiceModal.create(({ pageId, pageType }: ReplacePageModalProps) => {
  const { t } = useTranslation()

  const preSelectedFilter: PreSelectedFilterType | undefined = (() => {
    if (['upsell', 'downsell'].includes(pageType)) {
      return 'Checkout'
    }

    if (['checkout', 'thankyou', 'traffic'].includes(pageType)) {
      return pageType as PreSelectedFilterType
    }

    return undefined
  })()

  return (
    <TemplateModal
      form={({ onBack, close, template }) => {
        if (!template) return <></>
        return (
          <ReplacePageForm
            pageId={pageId}
            onReplace={close}
            template={template}
            close={close}
            onBack={onBack}
          />
        )
      }}
      title={t('replacePage.title')}
      replacedPageId={pageId}
      showBlankPage={false}
      preSelectedFilter={preSelectedFilter}
    />
  )
})
