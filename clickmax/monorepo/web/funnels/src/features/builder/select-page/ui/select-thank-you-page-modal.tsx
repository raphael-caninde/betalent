import NiceModal from '@ebay/nice-modal-react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useThankYouNodes } from '@/entities/builder/model/use-thank-you-nodes'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { TemplateModal } from '@/entities/page/ui/template-modal'
import { waitForNodeWithPageId } from '@/shared/lib/wait-for-node.js'
import type { PossibleNode } from '@/shared/model/node-contracts'
import { SelectPageForm } from './select-page-form.jsx'

export interface SelectThankYouPageModalProps {
  source: PossibleNode
  isEdit?: boolean
  isUpsell?: boolean
}

export const SelectThankYouPageModal = NiceModal.create(
  ({ source, isEdit, isUpsell }: SelectThankYouPageModalProps) => {
    const { data: funnel } = useFunnelQuery()
    const { addThankYouElements, updateThankYouNode } = useThankYouNodes()
    const { t } = useTranslation()
    const {
      snapshot: { nodes: _nodes },
    } = useBuilder()
    const queryClient = useQueryClient()

    return (
      <TemplateModal
        form={({ close, onBack, template, resolve }) => {
          function handleClose() {
            resolve()
            close()
          }

          return (
            <SelectPageForm
              onCreate={async (page) => {
                if (isEdit) {
                  await updateThankYouNode({
                    funnelId: funnel!.id,
                    nodeId: source.id,
                    data: { data: { pageId: page.id } },
                  })
                  await waitForNodeWithPageId(_nodes, page.id, 'thankyou', {
                    timeout: 4000,
                    checkInterval: 2,
                  })
                  await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                  handleClose()
                  return
                }
                await addThankYouElements({
                  funnelId: funnel!.id,
                  pageId: page.id,
                  parent: source,
                  isUpsell,
                })
                await waitForNodeWithPageId(_nodes, page.id, 'thankyou', {
                  timeout: 4000,
                  checkInterval: 2,
                })
                await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                handleClose()
              }}
              template={template}
              close={close}
              onBack={onBack}
            />
          )
        }}
        title={t('createPage.title')}
        preSelectedFilter="Obrigado"
        showBlankPage
      />
    )
  },
)
