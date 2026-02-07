/* eslint-disable boundaries/element-types */
import { Button } from '@clickmax/ui/button'
import { useUpdateProductMutation } from '@/entities/product/model/use-update-product-mutation'
import type { StatusType } from '@/entities/workflow/moderation-workflow'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { closeProductDetailDrawer } from '@/features/lib/open-workflow-drawers'
import { queryClient } from '@/shared/api/query-client'

interface ActionButtonBarProps {
  changeStep: (step: string) => void
  id: string
}

export const ActionButtonBar = ({ changeStep, id }: ActionButtonBarProps) => {
  const { mutateAsync: updateProduct, isPending } = useUpdateProductMutation()
  const {
    actions: { changeStatus },
  } = useModeration()

  const analyzeProduct = async (status: StatusType, step: string) => {
    if (id) {
      const response = await updateProduct({
        id,
        updateProductBody: { status },
      })

      if (response) {
        void queryClient.invalidateQueries({
          queryKey: ['list-products'],
        })
        void queryClient.invalidateQueries({
          queryKey: ['aggregators'],
        })

        if (status === 'pending') {
          closeProductDetailDrawer()
        }

        if (status !== 'pending') {
          changeStep(step)
        }
      }
    }
  }

  const recusedProduct = (statusProduct: StatusType) => {
    changeStatus(statusProduct)
    changeStep('moderation-product-blocked-refused')
  }

  return (
    <div className="absolute bottom-0 left-0 w-full bg-white py-4">
      <div className="flex w-full flex-row justify-around">
        <Button
          variant="ghost"
          className="min-w-[166px] bg-red-800 p-4 text-white"
          onClick={() => void recusedProduct('refused')}
          isLoading={isPending}
        >
          Recusar
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-black-base p-4 text-white"
          onClick={() => void recusedProduct('blocked')}
          isLoading={isPending}
        >
          Bloquear
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-yellow-800 p-4"
          onClick={() => void analyzeProduct('pending', '')}
          isLoading={isPending}
        >
          Manter em análise
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-green-900 p-4 hover:bg-green-800"
          onClick={() => void analyzeProduct('approved', 'moderation-product-success')}
          isLoading={isPending}
        >
          Aprovar
        </Button>
      </div>
    </div>
  )
}
