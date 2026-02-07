/* eslint-disable boundaries/element-types */
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useGetProductQuery } from '@/entities/product/model/use-get-product-query'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { CardEvent } from '@/shared/ui/deliverable-cards/card-event'
import { CardFile } from '@/shared/ui/deliverable-cards/card-file'
import { CardLink } from '@/shared/ui/deliverable-cards/card-link'
import { CardMembership } from '@/shared/ui/deliverable-cards/card-membership'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { ActionButtonBar } from './action-button-bar'
import { BasicProductInformation } from './basic-product-information'
import { ModerationProductDescriptionModal } from './moderation-product-description-modal'
import { ModerationProductFinishModal } from './moderation-product-finish-modal'
import { ModerationProductSuccessModal } from './moderation-product-success-modal'

export interface DetailProductModalProps {
  id: string
  productName?: string
  productStatus?: string
}

export const ProductDetailDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const {
    snapshot: { products, productSelectedId },
  } = useModeration()

  const { data } = useGetProductQuery(productSelectedId)

  const hasRefusedFile =
    data?.deliverables?.some((d) => d.category === 'file' && d.type === 'refused') || false

  const [step, setStep] = useState('product-information')

  const changeStep = (newStep: string) => {
    setStep(newStep)
  }

  const finishModerationProduct = step === 'moderation-product-finish' && products.length === 0

  return (
    <Sheet open={visible} onOpenChange={close}>
      {step === 'product-information' ? (
        <SheetContent
          side="right"
          className="flex h-full min-w-[900px] flex-col items-start justify-start rounded-none bg-[#fff]"
        >
          {hasRefusedFile && (
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between text-[#A81914]">
                Produto recusado
              </SheetTitle>
              <SheetDescription className="font-medium text-base text-black-base">
                Esse produto já foi recusado, favor conferir se o link do checkout e área de membros
                foram editados.
              </SheetDescription>
            </SheetHeader>
          )}

          <div className="flex max-h-[95%] w-full flex-col overflow-x-auto pr-10">
            <BasicProductInformation
              owner={data?.owner}
              aggregators={data?.aggregators}
              title={data?.name}
              description={data?.description}
              originalPrice={data?.originalPrice}
              newPrice={data?.newPrice}
              externalUrl={data?.externalUrl}
              internalUrl={data?.internalUrl}
              type={data?.type || 'other'}
            />

            <div className="my-8 flex w-full flex-col gap-2">
              {data?.deliverables.map((deliverable) => {
                switch (deliverable.category) {
                  case 'file':
                    return <CardFile key={deliverable.id} deliverableFile={deliverable} />
                  case 'link':
                    return <CardLink key={deliverable.id} deliverableLink={deliverable} />
                  case 'event':
                    return <CardEvent key={deliverable.id} deliverableEvent={deliverable} />

                  case 'membership':
                    return (
                      <CardMembership key={deliverable.id} deliverableMembership={deliverable} />
                    )
                  default:
                    return null
                }
              })}
            </div>
          </div>
          <ActionButtonBar changeStep={changeStep} id={productSelectedId} />
        </SheetContent>
      ) : null}
      {finishModerationProduct ? <ModerationProductFinishModal changeStep={changeStep} /> : null}
      {step === 'moderation-product-blocked-refused' ? (
        <ModerationProductDescriptionModal changeStep={changeStep} productName={data?.name} />
      ) : null}
      {step === 'moderation-product-success' ? (
        <ModerationProductSuccessModal changeStep={changeStep} />
      ) : null}
    </Sheet>
  )
})
