// TODO: mover logica do copy
import { Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { getNode } from '@/entities/builder/lib/node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useProductEdges } from '@/entities/builder/model/use-product-edges'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { cn } from '@/shared/lib/classnames'
import { getPlatformName } from '@/shared/lib/get-platform-name'
import { formatFunnelPageUrl, handleCopyPageLink } from '@/shared/lib/page-handler'
import type { ProductNode, ThankYouNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import { Check, CopyPasteV2, WarningOutline } from '@/shared/ui/icons'
import { Switch } from '@/shared/ui/switch'

interface ConnectCheckoutModalProps {
  offer: Offer
  edgeId: string
}

export const ConnectCheckoutModal = NiceModal.create(
  ({ offer, edgeId }: ConnectCheckoutModalProps) => {
    const {
      snapshot: { nodes },
    } = useBuilder()
    const { updateProductEdge, getProductEdge } = useProductEdges()
    const { data: funnel } = useFunnelQuery()
    const { t } = useTranslation()
    const { visible, remove, resolve } = useModal()
    const platformName = getPlatformName(offer.externalUrl!)
    const translations = t('connectCheckout', {
      returnObjects: true,
      offerName: offer.name,
      platformName: platformName === 'unknown' ? t('common.unknownPlatform') : platformName,
    })
    const edge = getProductEdge(edgeId)!
    const node = getNode(nodes as BuilderNodes, edge.target) as ProductNode | ThankYouNode
    const { data: page } = useGetPageDetailsQuery(node.data.pageId)
    const checked = edge.data?.isCheckoutConnected || false
    async function handleToggle(value: boolean) {
      await updateProductEdge({
        edgeId,
        funnelId: funnel!.id,
        data: { data: { isCheckoutConnected: value } },
      })
    }

    const pageUrl = formatFunnelPageUrl(page, funnel)

    return (
      <Modal.Root
        open={visible}
        onOpenChange={() => {
          resolve(checked)
          remove()
        }}
      >
        <Modal.Portal>
          <Modal.Overlay onClick={remove} />
          <Modal.Content className="w-10/12 max-w-[1016px] flex-row items-stretch">
            <div className="flex w-full flex-col">
              <p className="font-semibold text-[22px] text-black-base leading-[120%] tracking-[-0.44px]">
                {translations.title}
              </p>
              <div
                className={cn(
                  'mt-4 flex h-[60px] w-[60px] items-center justify-center rounded-full bg-gray-100 transition-colors',
                  { 'bg-green-800': checked },
                )}
              >
                {checked ? <Check className="stroke-[#F8F9FA]" /> : <WarningOutline />}
              </div>
              <button
                type="button"
                className="mt-auto mb-4 max-w-max font-medium text-black-base text-xs tracking-tighter"
              >
                {translations.help}
              </button>
            </div>
            <div className="flex flex-col gap-8">
              <p className="font-semibold text-base text-black-base tracking-tighter">
                {translations.description}
              </p>
              <span className="flex items-center justify-between rounded-[100px] bg-gray-base p-6 font-medium text-black-base text-sm tracking-tighter">
                https://{pageUrl}
                <button
                  type="button"
                  onClick={() => {
                    handleCopyPageLink(
                      pageUrl,
                      t('common.copyLink.success'),
                      t('common.copyLink.error'),
                    )
                  }}
                >
                  <CopyPasteV2 className="h-6 w-6 text-black-base" />
                </button>
              </span>
              <div className="flex w-full items-center justify-between border-t border-t-gray-100 pt-9">
                <label
                  htmlFor="checkout-connected"
                  className="font-semibold text-black-base text-sm tracking-tighter"
                >
                  {translations.confirm}
                </label>
                <Switch
                  id="checkout-connected"
                  checked={checked}
                  onChange={(value) => void handleToggle(value)}
                  className="bg-gray-200"
                />
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
