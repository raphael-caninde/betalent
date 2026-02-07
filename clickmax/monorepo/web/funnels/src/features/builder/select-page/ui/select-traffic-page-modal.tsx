import NiceModal from '@ebay/nice-modal-react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useTrafficNodes } from '@/entities/builder/model/use-traffic-nodes'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { TemplateModal } from '@/entities/page/ui/template-modal'
import { waitForNodeWithPageId } from '@/shared/lib/wait-for-node.js'
import type { PossibleNode, TrafficNode } from '@/shared/model/node-contracts'
import { SelectPageForm } from './select-page-form.jsx'

export interface SelectTrafficPageModalProps {
  source: PossibleNode
  isEdit?: boolean
  isStartTraffic?: boolean
}

export const SelectTrafficPageModal = NiceModal.create(
  ({ source, isEdit, isStartTraffic }: SelectTrafficPageModalProps) => {
    const { data: funnel } = useFunnelQuery()
    const {
      snapshot: { nodes: _nodes },
    } = useBuilder()
    const nodes = _nodes as BuilderNodes
    const mainSource = nodes.find(
      (mainTraffic) => mainTraffic.type === 'traffic' && mainTraffic.data.isMainFirstTraffic,
    )
    const { addTrafficElements, updateTrafficNode, addFirstTrafficNode, addFirstStartTrafficNode } =
      useTrafficNodes()
    const queryClient = useQueryClient()
    const { t } = useTranslation()
    const createPageTranslations = t('createPage', { returnObjects: true })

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
                  await updateTrafficNode({
                    funnelId: funnel!.id,
                    nodeId: source.id,
                    data: { data: { pageId: page.id } },
                  })
                  await waitForNodeWithPageId(_nodes, page.id, 'traffic')
                  await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                  handleClose()
                  return
                }
                if (nodes.length === 0) {
                  await addFirstTrafficNode({
                    funnelId: funnel!.id,
                    pageId: page.id,
                  })
                  await waitForNodeWithPageId(_nodes, page.id, 'traffic')
                  await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                  handleClose()
                  return
                }
                if (isStartTraffic) {
                  await addFirstStartTrafficNode({
                    funnelId: funnel!.id,
                    pageId: page.id,
                    parent: mainSource as TrafficNode,
                  })
                  await waitForNodeWithPageId(_nodes, page.id, 'traffic')
                  await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                  handleClose()
                  return
                }
                await addTrafficElements({
                  funnelId: funnel!.id,
                  pageId: page.id,
                  parent: source,
                })
                await waitForNodeWithPageId(_nodes, page.id, 'traffic')
                await queryClient.invalidateQueries({ queryKey: ['page', page.id] })
                handleClose()
              }}
              template={template}
              close={close}
              onBack={onBack}
            />
          )
        }}
        title={createPageTranslations.title}
        showBlankPage={true}
      />
    )
  },
)
