import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as RadioGroup from '@radix-ui/react-radio-group'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useProductEdges } from '@/entities/builder/model/use-product-edges'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { resolveHandler } from '@/shared/lib/resolve-handler'
import type { ProductNode, ThankYouNode } from '@/shared/model/node-contracts'
import { Check, PlusV2 } from '@/shared/ui/icons'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'
import { SelectEmptyState } from '@/shared/ui/select-empty-state'
import { SelectThankYouPageModal } from './select-thank-you-page-modal.jsx'

interface SelectThankYouNodeModalProps {
  source: ProductNode
  isUpsell: boolean
}

interface PageItemProps {
  id: string
}

function PageItem({ id }: PageItemProps) {
  const page = useGetPageDetailsQuery(id)

  return (
    <RadioGroup.Item
      value={id}
      className="flex w-full items-center justify-between rounded-[14px] px-2 py-4 shadow-product"
    >
      <div className="flex items-center gap-2">
        <img alt="thank you" src={page.data?.imageUrl || ''} className="h-10 w-10" />
        <span className="font-medium text-[13px] text-black-base leading-[120%] tracking-[-0.065px]">
          {page.data?.name}
        </span>
      </div>

      <div className="h-5 w-5 cursor-pointer rounded-full border border-neutral-base bg-white outline-none">
        <RadioGroup.Indicator className="relative flex h-full w-full items-center justify-center rounded-full bg-black-base">
          <Check className="absolute stroke-white" width={14} height={14} />
        </RadioGroup.Indicator>
      </div>
    </RadioGroup.Item>
  )
}

export const SelectThankYouNodeModal = NiceModal.create(
  ({ source, isUpsell }: SelectThankYouNodeModalProps) => {
    const { t } = useTranslation()
    const { data: funnel } = useFunnelQuery()
    const translations = t('chooseThankYouNode', { returnObjects: true })
    const [selectedNode, setSelectedNode] = useState<ThankYouNode | undefined>()
    const { connectProductEdge } = useProductEdges()
    const { visible, hide, remove, resolve } = useModal()
    const {
      snapshot: { nodes, edges },
    } = useBuilder()

    function handleClose(shouldResolve?: boolean) {
      delayRemoveSheet(remove)
      if (shouldResolve) {
        resolve()
      }
      void hide()
    }

    function onAdd() {
      if (!selectedNode) return
      return resolveHandler(
        () =>
          connectProductEdge({
            funnelId: funnel!.id,
            source,
            target: selectedNode,
            isUpsell,
          }),
        handleClose,
      )
    }

    function onAddPageClick() {
      void NiceModal.show(SelectThankYouPageModal, {
        source,
        isUpsell: !!isUpsell,
      }).then(() => handleClose(true))
    }

    const thankYouNodes = nodes.filter((target) => {
      const isThankYouNode = target.type === 'thankyou'
      if (!isThankYouNode) return false

      const sourceEdge = edges.find(
        (edge) => edge.source === source.id && edge.target === target.id,
      )
      if (sourceEdge) return false

      // TODO: melhorar verificação. se o usuário mover os nodes alterando as ordens, essa lógica aqui quebra.
      const isBeforeXSource = source.position.x < target.position.x
      const isAfterYSource = source.position.y > target.position.y
      if (!isUpsell) return isAfterYSource && isBeforeXSource
      return isBeforeXSource
    }) as Array<ThankYouNode>

    return (
      <Modal.Root
        open={visible}
        onOpenChange={() => {
          handleClose()
        }}
      >
        <Modal.Portal>
          <Modal.Overlay
            onClick={() => {
              handleClose()
            }}
          />
          <Modal.Content
            className={
              'mx-4 min-h-[800px] w-full max-w-[800px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-10 transition-all'
            }
          >
            <HeaderTextModal title={translations.title} onChangeClick={() => handleClose()} />

            <div className="h-full w-full">
              {thankYouNodes.length === 0 ? (
                <SelectEmptyState
                  onAddClick={onAddPageClick}
                  text={translations.emptyText}
                  cta={translations.addThankYouPage}
                />
              ) : (
                <>
                  <div className="custom-scrollbar scroll-margin-top relative mt-6 max-h-[530px] overflow-y-scroll">
                    <button
                      type="button"
                      className="mb-[14px] flex h-[96px] w-full items-center rounded-[14px] border border-[#DEE0E2] border-dashed bg-neutral-ultra-light p-4"
                      onClick={onAddPageClick}
                    >
                      <div className="flex w-full justify-between gap-1">
                        <p className="font-inter font-medium text-base leading-[150%]">
                          {translations.addThankYouPage}
                        </p>
                        <PlusV2 />
                      </div>
                    </button>

                    <RadioGroup.Root
                      className="flex flex-col p-1"
                      onValueChange={(pageId) => {
                        const node = thankYouNodes.find(
                          (thankYouNode) => thankYouNode.data.pageId === pageId,
                        )
                        setSelectedNode(node)
                      }}
                    >
                      {thankYouNodes.map((node) => (
                        <PageItem key={node.data.pageId} id={node.data.pageId} />
                      ))}
                    </RadioGroup.Root>
                    <div className="h-[60px]" />
                  </div>
                  <div className="relative">
                    <div
                      className="absolute bottom-0 left-0 h-16 w-full"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255, 255, 255, 0.00) 4.27%, rgba(255, 255, 255, 0.67) 41.03%, #FFF 100%)',
                      }}
                    />
                  </div>
                  <div className="flex flex-col items-end gap-7">
                    <Button
                      size="large"
                      className="min-w-[180px]"
                      disabled={!selectedNode}
                      onClick={() => void onAdd()}
                    >
                      {translations.addToFunnel}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
