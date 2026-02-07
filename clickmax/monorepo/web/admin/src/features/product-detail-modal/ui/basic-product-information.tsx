import type { GetProduct2xx, GetProduct2xxAggregators } from '@clickmax/admin-sdk'
import { Icons } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { formatCurrency } from '@/shared/lib/formatters'
import useCopyToClipboard from '@/shared/lib/use-copy-to-clipboard'
import { ProductStatusModerationDetail } from '@/shared/ui/product-status-moderation-detail'
import Tooltip from '@/shared/ui/tooltip'

type BasicProductInformationOmitProps = Omit<
  GetProduct2xx,
  'owner' | 'aggregators' | 'originalPrice' | 'deliverables' | 'hash' | 'name'
>

interface BasicProductInformationProps extends BasicProductInformationOmitProps {
  title: string | undefined
  owner: string | undefined
  aggregators: GetProduct2xxAggregators | undefined
  originalPrice: number | undefined
}

export const BasicProductInformation = ({
  title,
  description,
  originalPrice,
  newPrice,
  externalUrl,
  internalUrl,
  type,
  aggregators = {
    approved: 0,
    blocked: 0,
    pending: 0,
    refused: 0,
    incomplete: 0,
    archived: 0,
    pendingModeration: 0,
  },
  owner = '',
}: BasicProductInformationProps) => {
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const [formatedType, setFormatedType] = useState<string>()

  const types = {
    course: 'Curso',
    event: 'Evento',
    mentorship: 'Mentoria',
    consultancy: 'Consultoria',
    ebook: 'E-book',
    community: 'Comunidade',
    physical: 'Produto Físico',
    services: 'Serviços',
    software: 'Software',
    other: 'Outro',
  }

  useEffect(() => {
    if (type in types) {
      setFormatedType(types[type])
    } else {
      setFormatedType(types.other)
    }
  }, [type])

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-row items-end justify-between">
        <div className="flex w-[529px] flex-col justify-between">
          <h4 className="mb-6 font-semibold text-3xl text-[#363940]">{title}</h4>
          {description && (
            <div className="min-h-20 w-full">
              <p className="font-medium text-base text-black-base">{description}</p>
            </div>
          )}

          <div className="mt-11 mb-8 flex w-full flex-row justify-between">
            <p className="font-semibold text-[#000] text-base">Valor do produto cadastrado</p>
            <p className="font-semibold text-[#000] text-xl">
              {formatCurrency(newPrice ? newPrice : originalPrice!, 'BRL')}
            </p>
          </div>

          <div className="mb-8 flex w-full flex-row justify-between">
            <p className="font-semibold text-[#000] text-base">Tipo do produto</p>
            <p className="font-semibold text-[#000] text-xl">{formatedType}</p>
          </div>

          <hr />
        </div>

        <ProductStatusModerationDetail owner={owner} {...aggregators} />
      </div>

      <div className="mt-9 flex w-full flex-col">
        <p className="mb-6 font-semibold text-base text-black-base">Link do checkout</p>
        {externalUrl ? (
          <div className="mb-8 flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-black-base text-sm">{externalUrl}</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-black-base"
                onClick={() => handleTooltipCopy(externalUrl || '', 0)}
              />
            </Tooltip>
          </div>
        ) : (
          <div className="mb-8 flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-black-base text-sm">{internalUrl}</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-black-base"
                onClick={() => handleTooltipCopy(`${internalUrl}`, 0)}
              />
            </Tooltip>
          </div>
        )}
        <hr />
      </div>
    </div>
  )
}
