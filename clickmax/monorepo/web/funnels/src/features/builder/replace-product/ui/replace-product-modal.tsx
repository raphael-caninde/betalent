import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProductNodes } from '@/entities/builder/model/use-product-nodes'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { getOffers } from '@/entities/product/lib/product-helpers'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { OfferSelector } from '@/entities/product/ui/offer-selector'
import { delayRemoveSheet } from '@/shared/lib/delay'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import { PlusV2 } from '@/shared/ui/icons'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'
import { SelectEmptyState } from '@/shared/ui/select-empty-state'

interface ReplaceProductModalProps {
  source: ProductNode
  onAddProductClick: () => void
}

export const ReplaceProductModal = NiceModal.create(
  ({ source, onAddProductClick }: ReplaceProductModalProps) => {
    const { t } = useTranslation()
    const translations = t('replaceProduct', { returnObjects: true })
    const { visible, hide, remove, resolve } = useModal()
    const { data: funnel } = useFunnelQuery()
    const { productNodes, isSaving, updateProductNode } = useProductNodes()
    const { data: products } = useListProductsQuery({
      projectId: funnel!.projectId,
    })
    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null)
    const usedOffers = productNodes.map((node) => node.data.offerId)
    const productsWithAvailableOffers = (products || []).filter((product) => {
      return product.offers.some((offer) => !usedOffers.includes(offer.id))
    })
    const availableOffers = getOffers(productsWithAvailableOffers)
    const showEmptyState = availableOffers.length === 0
    function handleClose(shouldResolve?: boolean) {
      delayRemoveSheet(remove)
      if (shouldResolve) {
        resolve()
      }
      void hide()
    }
    async function handleReplace() {
      try {
        if (!selectedOffer) return
        await updateProductNode({
          data: {
            data: {
              offerId: selectedOffer.id,
            },
          },
          funnelId: funnel!.id,
          nodeId: source.id,
        })
        handleClose(true)
      } catch (_error) {
        //
      }
    }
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

            {showEmptyState ? (
              <SelectEmptyState
                text={t('chooseProduct.emptyText')}
                cta={t('common.addProduct')}
                onAddClick={onAddProductClick}
              />
            ) : (
              <>
                <div className="custom-scrollbar scroll-margin-top relative mt-6 max-h-[530px] w-full overflow-y-scroll">
                  <button
                    type="button"
                    className="mb-[14px] flex h-[96px] w-full items-center rounded-[14px] border border-[#DEE0E2] border-dashed bg-neutral-ultra-light p-4"
                    onClick={onAddProductClick}
                  >
                    <div className="flex w-full justify-between gap-1">
                      <p className="font-inter font-medium text-base leading-[150%]">
                        {t('common.addProduct')}
                      </p>
                      <PlusV2 />
                    </div>
                  </button>
                  <OfferSelector
                    products={productsWithAvailableOffers}
                    onSelect={(offer) => {
                      if (selectedOffer?.id === offer.id) {
                        setSelectedOffer(null)
                      } else {
                        setSelectedOffer(offer)
                      }
                    }}
                    value={selectedOffer?.id}
                  />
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

                <div className="flex w-full items-center justify-end gap-4">
                  <Button
                    type="button"
                    disabled={!selectedOffer}
                    onClick={() => void handleReplace()}
                    isLoading={isSaving}
                    className="h-10 max-w-[195px] px-4 py-1.5"
                  >
                    {translations.replace}
                  </Button>
                </div>
              </>
            )}
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
