import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getNodeWithOffer } from '@/entities/builder/lib/product-node-helpers'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useConditionalNodes } from '@/entities/builder/model/use-conditional-nodes'
import { useProductEdges } from '@/entities/builder/model/use-product-edges'
import { useProductNodes } from '@/entities/builder/model/use-product-nodes'
import {
  addConditionalOffersStep,
  addConditionalStep,
} from '@/entities/conditional/lib/conditional-helper'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { getOffers } from '@/entities/product/lib/product-helpers'
import { GetAvaliabeOffersWithConditional } from '@/entities/product/model/use-cases/get-products-with-avaliable-conditional-offers.ts'
import { GetProductsWithRespectiveAvailableOffers } from '@/entities/product/model/use-cases/get-products-with-respective-available-offers'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { OfferSelector } from '@/entities/product/ui/offer-selector'
import { cn } from '@/shared/lib/classnames'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { formatCurrency } from '@/shared/lib/formatters'
import { resolveHandler } from '@/shared/lib/resolve-handler'
import { waitForNodeWithPageId } from '@/shared/lib/wait-for-node.js'
import type { PossibleNode, ProductNode } from '@/shared/model/node-contracts'
import type { ConditionalOffer, Offer } from '@/shared/model/offer'
import { FunnelTag } from '@/shared/ui/funnel-tag'
import { Label, PlusV2 } from '@/shared/ui/icons'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'
import { SelectEmptyState } from '@/shared/ui/select-empty-state'
import { AddTagsModal } from '../../add-tag/ui/add-tags-modal.jsx'
import TabConditionalSelector from './tab-conditional-selector.jsx'
import type { Tab } from './tab-selector.jsx'
import TabSelector from './tab-selector.jsx'

interface AddProductNodeModalProps {
  source?: ProductNode
  isUpsell?: boolean
  isStartOffer?: boolean
  onAddProductClick: (onSuccess: (productId: string) => void) => void
}

export const AddProductNodeModal = NiceModal.create(
  ({ onAddProductClick, source, isUpsell, isStartOffer }: AddProductNodeModalProps) => {
    const { visible, hide, remove, resolve } = useModal()
    const { t } = useTranslation()
    const {
      snapshot: { nodes: _nodes, edges: _edges },
    } = useBuilder()
    const queryClient = useQueryClient()

    const nodes = _nodes as BuilderNodes
    const edges = _edges as BuilderEdges
    const mainSource = nodes.find(
      (mainOffer) => mainOffer.type === 'product' && mainOffer.data.isMainFirstOffer,
    )
    const scrollDivRef = useRef<HTMLDivElement | null>(null)
    const {
      productNodes,
      productEdges,
      addProductUpsellNode,
      addProductDownsellNode,
      addFirstOfferProductNode,
      addMainFirstOfferProductNode,
      isSaving,
    } = useProductNodes()
    const {
      addConditionalNode,

      isLoading: isSavingConditional,
    } = useConditionalNodes()
    const isFirstProductNode = productNodes.length === 0
    const { connectProductEdge } = useProductEdges()
    const { data: funnel } = useFunnelQuery()
    const { data: products } = useListProductsQuery({
      projectId: funnel!.projectId,
    })

    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null)
    const [selectedStep, setSelectedStep] = useState<number>(0)
    const [selectedConditionalOffer, setSelectedConditionalOffer] = useState<
      ConditionalOffer[][] | null
    >(null)

    const [activeTab, setActiveTab] = useState<Tab>('product')
    const [shouldResetOffer, setShouldResetOffer] = useState(true)
    const [tags, setTags] = useState<{ id: string; name: string }[]>([])
    const translations = t('chooseProduct', {
      returnObjects: true,
      type: isUpsell ? 'UpSell' : 'DownSell',
    })
    const translationsCommon = t('common', {
      returnObjects: true,
    })
    const [productId, setProductId] = useState('')

    const conditionalSteps = [
      t('chooseConditional.thePersonBought'),
      t('chooseConditional.offerHer'),
      t('chooseConditional.haventBought'),
      'review',
    ]

    const handleSelectConditionalProduct = (offer: Offer) => {
      const offersStep = addConditionalOffersStep(selectedConditionalOffer, selectedStep, offer)
      setSelectedConditionalOffer(offersStep)
    }

    const handleAddConditionalStep = () => {
      const step = addConditionalStep(selectedStep, conditionalSteps.length)
      setSelectedStep(step)
    }

    const stepsConcluded = selectedStep + 1 === conditionalSteps.length

    const productsWithAvailableOffers = new GetProductsWithRespectiveAvailableOffers().execute({
      nodes: productNodes,
      products: products || [],
      currentNode: source,
      isUpsell,
      edges: productEdges,
      selectedConditionalOffers: selectedConditionalOffer as ConditionalOffer[][],
      currentStep: selectedStep,
    })

    const offersForConditional = new GetAvaliabeOffersWithConditional().execute({
      nodes,
      products: products || [],
      currentNode: source,
      isUpsell,
      edges,
    })

    const availableOffers = getOffers(productsWithAvailableOffers)
    const availableOffersForConditional = getOffers(offersForConditional)

    useEffect(() => {
      if (shouldResetOffer && productId) {
        const product = productsWithAvailableOffers.find((prod) => prod.id === productId)

        if (product) {
          setSelectedOffer(product.offers[0]!)
          setShouldResetOffer(false)
        }
      }
    }, [productId, productsWithAvailableOffers, shouldResetOffer])

    useEffect(() => {
      scrollDivRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [selectedStep])

    const showEmptyState = availableOffers.length === 0
    const isConditionalEmpty = availableOffersForConditional.length === 0
    const showTags = selectedOffer && !selectedOffer.externalUrl

    function handleClose(shouldResolve?: boolean) {
      delayRemoveSheet(remove)
      if (shouldResolve) {
        resolve()
      }
      void hide()
    }
    function handleAddProductClick() {
      onAddProductClick((newProductId) => {
        setProductId(newProductId)
        setShouldResetOffer(true)
      })
    }
    const newOfferId = products?.find((p) => p.id === productId)?.offers[0]!.id

    async function handleAddNode() {
      if (activeTab === 'conditional' && selectedConditionalOffer) {
        return resolveHandler(async () => {
          await addConditionalNode({
            funnelId: funnel!.id,
            source: source as PossibleNode,
            conditions: selectedConditionalOffer.flat(),
            isUpsell: !!isUpsell,
          })
          await waitForNodeWithPageId(_nodes, selectedOffer?.id!, 'product')
          await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer?.id!] })
          return { success: true }
        }, handleClose)
      }
      if (!selectedOffer) return
      if (isFirstProductNode) {
        return resolveHandler(async () => {
          await addMainFirstOfferProductNode({
            offerId: selectedOffer.id,
            funnelId: funnel!.id,
            tags: tags.map((tag) => tag.id),
            source: source as ProductNode,
          })
          await waitForNodeWithPageId(_nodes, selectedOffer.id, 'product')
          await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer.id] })
          return { success: true }
        }, handleClose)
      }
      if (!source) return
      const existingNode = getNodeWithOffer(productNodes, selectedOffer.id)
      if (existingNode) {
        return resolveHandler(async () => {
          await connectProductEdge({
            funnelId: funnel!.id,
            source,
            target: existingNode,
            isUpsell: !!isUpsell,
          })
          await waitForNodeWithPageId(_nodes, selectedOffer.id, 'product')
          await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer.id] })
          return { success: true }
        }, handleClose)
      }
      if (isStartOffer && isUpsell) {
        return resolveHandler(async () => {
          await addFirstOfferProductNode({
            funnelId: funnel!.id,
            offer: selectedOffer,
            source: mainSource as ProductNode,
            tags: tags.map((tag) => tag.id),
          })
          await waitForNodeWithPageId(_nodes, selectedOffer.id, 'product')
          await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer.id] })
          return { success: true }
        }, handleClose)
      }
      if (isUpsell || isUpsell === undefined) {
        return resolveHandler(async () => {
          await addProductUpsellNode({
            funnelId: funnel!.id,
            offer: selectedOffer,
            source,
            tags: tags.map((tag) => tag.id),
          })
          await waitForNodeWithPageId(_nodes, selectedOffer.id, 'product')
          await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer.id] })
          return { success: true }
        }, handleClose)
      }
      return resolveHandler(async () => {
        await addProductDownsellNode({
          funnelId: funnel!.id,
          offer: selectedOffer,
          source,
          tags: tags.map((tag) => tag.id),
        })
        await waitForNodeWithPageId(_nodes, selectedOffer.id, 'product')
        await queryClient.invalidateQueries({ queryKey: ['page', selectedOffer.id] })
        return { success: true }
      }, handleClose)
    }
    const tagsToShow = tags.slice(0, 4)

    const ProductContent = () => {
      return (
        <>
          {showEmptyState ? (
            <SelectEmptyState
              text={t('chooseProduct.emptyText')}
              cta={t('common.addProduct')}
              onAddClick={handleAddProductClick}
            />
          ) : (
            <div className="mt-6 flex flex-col gap-6">
              <div
                className={cn(
                  'custom-scrollbar scroll-margin-top relative max-h-[530px] overflow-y-scroll',
                  { 'max-h-[434px]': showTags },
                )}
              >
                <button
                  type="button"
                  className="mb-[14px] flex h-[96px] w-full items-center rounded-[14px] border border-[#DEE0E2] border-dashed bg-neutral-ultra-light p-4"
                  onClick={handleAddProductClick}
                >
                  <div className="flex w-full justify-between gap-1">
                    <p className="font-inter font-medium text-base leading-[150%]">
                      {translationsCommon.addProduct}
                    </p>
                    <PlusV2 />
                  </div>
                </button>

                <OfferSelector
                  className=""
                  products={productsWithAvailableOffers}
                  onSelect={(offer) => {
                    if (selectedOffer?.id === offer.id) {
                      setSelectedOffer(null)
                    } else {
                      setSelectedOffer(offer)
                    }
                    setTags([])
                  }}
                  value={selectedOffer?.id}
                  newOfferId={newOfferId}
                />
              </div>

              {showTags && (
                <button
                  type="button"
                  className="flex w-full flex-col gap-4 rounded-2xl border border-[#0000000a] bg-[#00000005] p-4"
                  onClick={() =>
                    void NiceModal.show(AddTagsModal, {
                      onAdd(newTags) {
                        setTags(newTags)
                      },
                      tags,
                    })
                  }
                >
                  <div className="flex w-full items-center gap-3">
                    <Label width={20} height={20} />
                    <div className="flex w-full flex-col gap-[2px]">
                      <span className="text-start font-inter font-medium text-neutral-ultra-dark text-sm leading-[150%]">
                        {translations.addLabel}
                      </span>
                      <span className="text-start font-inter text-[10px] text-neutral-base leading-[150%]">
                        {translations.addLabelDesc}
                      </span>
                    </div>

                    <PlusV2 />
                  </div>

                  {tags.length > 0 && (
                    <span className="flex flex-wrap gap-x-3 gap-y-6">
                      {tagsToShow.map((tag) => (
                        <FunnelTag key={tag.id}>{tag.name}</FunnelTag>
                      ))}
                      {tags.length > 4 && <FunnelTag>+{tags.length - 4}</FunnelTag>}
                    </span>
                  )}
                </button>
              )}

              <div className="flex justify-end gap-4">
                <Button
                  size="small"
                  onClick={() => {
                    handleClose()
                  }}
                  variant="outlined"
                >
                  {translations.cancel}
                </Button>
                <Button
                  size="small"
                  disabled={!selectedOffer}
                  onClick={() => void handleAddNode()}
                  isLoading={isSaving}
                >
                  {translations.addToFunnel}
                </Button>
              </div>
            </div>
          )}
        </>
      )
    }

    const ConditionalContent = () => {
      return showEmptyState && selectedStep === 0 ? (
        <SelectEmptyState
          text={t('chooseProduct.emptyText')}
          cta={t('common.addProduct')}
          onAddClick={handleAddProductClick}
        />
      ) : (
        <>
          <div className="mt-2 mb-6">
            <TabConditionalSelector
              selectedStep={selectedStep}
              setSelectedStep={(value: number) => {
                setSelectedStep(value)
              }}
            />
          </div>

          <div>
            {conditionalSteps.map((step, index) => {
              const isSelected = index === selectedStep
              const selectedConditionalOfferStep = selectedConditionalOffer?.[index] || []
              const isPreviousStep = index < selectedStep
              const isLastStep = index === conditionalSteps.length - 1
              const number = index + 1
              const value =
                selectedStep === 0
                  ? selectedConditionalOfferStep.map((offer) => offer.id)
                  : selectedConditionalOfferStep[0]?.id

              return (
                <div key={index} className={cn('rounded-xl', !isSelected && 'hidden')}>
                  <span
                    className={cn('flex items-center font-semibold', !isPreviousStep && 'gap-4')}
                  >
                    <p
                      className={cn(
                        'mb-6 font-bold font-plus-jakarta-sans text-[20px] text-neutral-ultra-dark leading-[120%]',
                        (!isSelected || isLastStep) && 'hidden',
                      )}
                    >
                      {`${number}.${step}`}
                    </p>
                  </span>

                  {isSelected && !isLastStep && (
                    <div>
                      <div
                        className="custom-scrollbar scroll-margin-top relative max-h-[400px] overflow-y-auto"
                        ref={scrollDivRef}
                      >
                        <OfferSelector
                          className="pr-3"
                          products={
                            selectedStep === 0 ? offersForConditional : productsWithAvailableOffers
                          }
                          onSelect={(offer) => {
                            handleSelectConditionalProduct(offer)
                            setTags([])
                          }}
                          value={value}
                        />
                      </div>
                      <div className="mt-6 flex justify-end gap-4">
                        {index !== 0 && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setSelectedStep((valueStep) => valueStep - 1)
                            }}
                            className="min-w-[152px] px-4 py-2.5 font-inter"
                          >
                            {t('chooseConditional.back')}
                          </Button>
                        )}

                        <Button
                          size="small"
                          variant="solid"
                          disabled={selectedConditionalOfferStep.length === 0}
                          onClick={handleAddConditionalStep}
                          className="px-4 py-2.5 font-inter"
                        >
                          {t('chooseConditional.addToConditional')}
                        </Button>
                      </div>
                    </div>
                  )}

                  {isLastStep &&
                    conditionalSteps.slice(0, 3).map((stepLast, indexLast) => (
                      <div key={stepLast}>
                        <p className="mt-4 font-bold font-plus-jakarta-sans text-lg text-neutral-base leading-[120%]">
                          {indexLast + 1}.{stepLast}
                        </p>

                        {selectedConditionalOffer?.[indexLast] &&
                          selectedConditionalOffer[indexLast]!.length > 0 && (
                            <div className="mt-2 flex flex-col gap-4">
                              {selectedConditionalOffer[indexLast]!.map((offer, idx) => (
                                <div
                                  key={idx}
                                  className="flex justify-between rounded-[14px] bg-[#ffffffcc] p-4 shadow-product"
                                >
                                  <div className="flex flex-col gap-1">
                                    <p className="font-inter font-semibold text-lg text-neutral-ultra-dark leading-[140%]">
                                      {offer.name}
                                    </p>
                                    <p className="font-inter font-normal text-neutral-dark text-xs leading-[150%]">
                                      {formatCurrency(offer.originalPrice, offer.currency)}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-4">
                                    <button
                                      onClick={() => setSelectedStep(indexLast)}
                                      type="button"
                                    >
                                      Alterar
                                    </button>
                                    <img
                                      src={offer.thumbnail}
                                      alt={offer.name}
                                      className="h-16 w-16 rounded-lg object-cover"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}
                </div>
              )
            })}

            {stepsConcluded && (
              <div className="mt-6 flex justify-end gap-4">
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setSelectedStep((value) => value - 1)
                  }}
                  className="min-w-[152px] px-4 py-2.5 font-inter"
                >
                  {t('chooseConditional.back')}
                </Button>

                <Button
                  size="small"
                  variant="solid"
                  isLoading={isSavingConditional}
                  onClick={() => void handleAddNode()}
                  className="min-w-[200px] items-center px-4 py-2.5 font-inter"
                >
                  {t('chooseConditional.createConditional')}
                </Button>
              </div>
            )}
          </div>
        </>
      )
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay
            onClick={() => {
              handleClose()
            }}
          />
          <Modal.Content
            className={
              'mx-4 w-full max-w-[800px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-10 transition-all'
            }
          >
            {/*       <SelectedNodeHeader products={products || []} source={source} /> */}
            <HeaderTextModal
              title={isFirstProductNode ? translations.firstProductTitle : translations.title}
              onChangeClick={() => handleClose(false)}
            />

            <div className="flex w-full flex-col">
              {!isFirstProductNode && !isStartOffer && !isConditionalEmpty && (
                <div className="mt-6">
                  <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />
                </div>
              )}

              {activeTab === 'product' ? <ProductContent /> : <ConditionalContent />}
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
