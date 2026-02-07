import { Button, TextArea } from '@clickmax/ui'
import { useState } from 'react'
import { useUpdateProductMutation } from '@/entities/product/model/use-update-product-mutation'
import type { StatusType } from '@/entities/workflow/moderation-workflow'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { queryClient } from '@/shared/api/query-client'
import { SheetContent } from '@/shared/ui/sheet'

interface ModerationProductDescriptionModalProps {
  changeStep: (step: string) => void
  productName?: string
}

const optionsModeration = [
  'Fraude e atividades ilegais',
  'Condutas criminosas',
  'Privacidade e direitos pessoais',
  'Itens não autorizados',
  'Falsidade ou engano',
  'Violação de leis e regulamentos',
  'Conteúdo explícito ou sensível',
  'Infringe direitos autorais',
  'Terapias não comprovadas',
]

export const ModerationProductDescriptionModal = ({
  changeStep,
  productName = '',
}: ModerationProductDescriptionModalProps) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [internalNotesText, setInternalNotesText] = useState<string>()

  const { mutateAsync: updateProduct, isPending } = useUpdateProductMutation()
  const {
    snapshot: { productSelectedId, status },
  } = useModeration()

  const verifyCauseSelected = (cause: string) => {
    const causes = selectedOptions
    const index = causes.indexOf(cause)

    return index === -1
  }

  const handleAddSelectedOption = (cause: string) => {
    const causes = selectedOptions

    const index = causes.indexOf(cause)
    if (!verifyCauseSelected(cause)) {
      causes.splice(index, 1)
    } else {
      causes.push(cause)
    }

    setSelectedOptions(() => [...causes])
  }

  const analyzeProduct = async (statusType: StatusType) => {
    if (productSelectedId) {
      const response = await updateProduct({
        id: productSelectedId,
        updateProductBody: {
          status: statusType,
          refusedReason: selectedOptions,
          internalNotes: internalNotesText,
        },
      })

      if (response) {
        void queryClient.invalidateQueries({
          queryKey: ['list-products'],
        })
        void queryClient.invalidateQueries({
          queryKey: ['aggregators'],
        })
        changeStep('moderation-product-success')
      }
    }
  }

  return (
    <SheetContent
      side="right"
      className="flex h-full min-w-[900px] flex-col items-center justify-center rounded-none bg-[#fff] p-0"
    >
      <div className="flex w-[708px] flex-col">
        <div className="flex max-w-[482px] flex-col gap-4">
          <h1 className="font-semibold text-[#A81914] text-[32px]">
            Produto recusado: {productName}
          </h1>

          <h3 className="font-semibold text-[#363940] text-base">
            Selecione um ou mais motivos para recusar e um e-mail automático será enviado para o
            produtor
          </h3>
        </div>

        <div className="mt-9 mb-8 flex w-full flex-row flex-wrap gap-4">
          {optionsModeration.map((cause: string) => {
            const isSelected = !verifyCauseSelected(cause)
              ? 'bg-[#1D0092] text-[#FFFFFF]'
              : 'bg-[#E4ECFF] text-[#1D0092]'

            return (
              <div
                className={`rounded-full ${isSelected} px-6 py-4 font-semibold text-[#1D0092] text-sm`}
                key={cause}
                onClick={() => handleAddSelectedOption(cause)}
                onKeyDown={() => handleAddSelectedOption(cause)}
              >
                {cause}
              </div>
            )
          })}
        </div>
        <hr />
        <h3 className="mt-8 mb-4 font-semibold text-[#363940] text-sm">
          Deseja cadastrar um texto para controle interno? (Opcional)
        </h3>
        <TextArea onChange={(e) => setInternalNotesText(e.target.value)} />

        <div className="mt-8 flex w-full flex-row justify-between">
          <Button
            className="min-w-[166px] px-6 py-4"
            variant="outlined"
            onClick={() => changeStep('product-information')}
          >
            Rever status
          </Button>
          <div className="flex flex-row gap-4">
            <Button
              variant="outlined"
              className="min-w-[166px] px-6 py-4"
              onClick={() => changeStep('product-information')}
            >
              Cancelar
            </Button>
            <Button
              className="min-w-[166px] px-6 py-4"
              onClick={() => void analyzeProduct(status)}
              isLoading={isPending}
            >
              Enviar
            </Button>
          </div>
        </div>
      </div>
    </SheetContent>
  )
}
