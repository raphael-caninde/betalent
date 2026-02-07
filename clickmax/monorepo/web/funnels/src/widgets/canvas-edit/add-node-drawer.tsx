import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { NextStepText } from '@/features/builder/add-product-node/ui/next-step-text'
import { AddProductNodeModal } from '@/features/builder/add-product-node/ui/select-product-modal'
import { SelectedNodeHeader } from '@/features/builder/add-product-node/ui/selected-node-header'
import { SelectThankYouNodeModal } from '@/features/builder/select-page/ui/select-thank-you-node-modal'
import { SelectThankYouPageModal } from '@/features/builder/select-page/ui/select-thank-you-page-modal'
import { SelectTrafficPageModal } from '@/features/builder/select-page/ui/select-traffic-page-modal'
import { AddProductModal } from '@/features/product/add/ui/add-product-modal'
import { delayRemoveSheet } from '@/shared/lib/delay'
import type { PossibleNode, ProductNode } from '@/shared/model/node-contracts'
import { Browser, CheckmarkDone, ShoppingCart } from '@/shared/ui/icons'
import { NodeTypeOption } from '@/shared/ui/node-type-option'
import { Sheet, SheetContent } from '@/shared/ui/sheet'

interface AddNodeDrawerProps {
  source?: PossibleNode
  isUpsell?: boolean
  isStartOffer?: boolean
  isStartTraffic?: boolean
}

export const AddNodeDrawer = NiceModal.create(
  ({ source, isUpsell, isStartOffer, isStartTraffic }: AddNodeDrawerProps) => {
    const {
      snapshot: { nodes },
    } = useBuilder()
    const { t } = useTranslation()
    const translations = t('addNode', { returnObjects: true })
    const { data: funnel } = useFunnelQuery()
    const { data: products } = useListProductsQuery({
      projectId: funnel!.projectId,
    })
    const { visible, hide, remove } = useModal()
    const hasNodes = nodes.length !== 0
    const hasSomeProductNode = nodes.some((node) => node.type === 'product')
    function handleClose() {
      delayRemoveSheet(remove)
      void hide()
    }

    return (
      <Sheet open={visible} onOpenChange={handleClose}>
        <SheetContent className="p-0" side="newLeft">
          <SelectedNodeHeader products={products || []} source={source} />
          <div className="px-6 py-6">
            <NextStepText title={translations.title} hiddenChange />
            <ul className="mt-6 flex flex-col gap-2">
              {(!hasSomeProductNode || isStartTraffic) && (
                <li>
                  <NodeTypeOption
                    name={translations.page.traffic.title}
                    description={translations.page.traffic.description}
                    onSelect={() => {
                      void NiceModal.show(SelectTrafficPageModal, {
                        source,
                        isStartTraffic,
                      }).then(handleClose)
                    }}
                    icon={<Browser />}
                  />
                </li>
              )}
              {!isStartTraffic && (
                <li>
                  <NodeTypeOption
                    name={translations.page.product.title}
                    description={translations.page.product.description}
                    icon={<ShoppingCart />}
                    onSelect={() => {
                      void NiceModal.show(AddProductNodeModal, {
                        source: source as ProductNode | undefined,
                        isUpsell,
                        isStartOffer,
                        onAddProductClick: (onSuccess) =>
                          void NiceModal.show(AddProductModal).then((productId) => {
                            if (productId) {
                              onSuccess(productId as string)
                            }
                          }),
                      }).then(handleClose)
                    }}
                  />
                </li>
              )}
              {hasNodes && !isStartOffer && !isStartTraffic && (
                <li>
                  <NodeTypeOption
                    name={translations.page.thankYou.title}
                    description={translations.page.thankYou.description}
                    icon={<CheckmarkDone />}
                    onSelect={() => {
                      if (!hasSomeProductNode) {
                        void NiceModal.show(SelectThankYouPageModal, {
                          source,
                          isUpsell: !!isUpsell,
                        }).then(handleClose)
                        return
                      }
                      void NiceModal.show(SelectThankYouNodeModal, {
                        source: source as ProductNode,
                        isUpsell,
                      }).then(handleClose)
                    }}
                  />
                </li>
              )}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
