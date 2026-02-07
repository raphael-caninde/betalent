import type { GetProduct2xxDeliverablesItem } from '@clickmax/admin-sdk'
import { Button } from '@clickmax/ui'
import { formatFileSize } from '@/shared/lib/format-file-size'

interface DeliveryListProps {
  deliverables?: GetProduct2xxDeliverablesItem[]
}

export function DeliveryList({ deliverables }: DeliveryListProps) {
  return (
    <div className="flex w-full flex-col gap-8">
      {deliverables?.map((product) => {
        if (product.category !== 'file') return null
        return (
          <div
            key={product.title + product.createdAt}
            className="flex w-full flex-wrap justify-between rounded-2xl bg-white p-[30px] md:flex-nowrap"
          >
            <div className="flex w-full flex-wrap justify-center gap-9 md:justify-start">
              <div className="flex min-h-[194px] w-full max-w-[200px] items-center justify-center rounded-2xl bg-[#4198a9] p-5">
                <img src={product.url} alt={product.title} />
              </div>
              <div className="w-full max-w-[472px]">
                <p className="font-semibold text-[22px] text-black-base">{product.title}</p>
                <p className="font-medium text-base text-black-base">{product.description}</p>
              </div>
            </div>
            <div className="flex w-full max-w-[293px] flex-col gap-5">
              <div className="flex w-full items-center justify-between">
                <p className="font-medium text-base text-gray-600">Data da compra</p>
                <p className="font-semibold text-base text-black-base">
                  {new Date(product.createdAt).toLocaleDateString('pt-BR', {
                    timeZone: 'UTC',
                  })}
                </p>
              </div>
              <hr />
              <div className="flex w-full items-center justify-between">
                <p className="font-medium text-base text-gray-600">Formato</p>
                <p className="font-semibold text-base text-black-base uppercase">
                  {product.type?.split('/').pop()}
                </p>
              </div>
              <hr />
              <div className="flex w-full items-center justify-between">
                <p className="font-medium text-base text-gray-600">Tamanho</p>
                <p className="font-semibold text-base text-black-base">
                  {formatFileSize(product.size ?? '')}
                </p>
              </div>
              <hr />
              <Button asChild variant="solid">
                <a
                  href={product.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-full text-center"
                >
                  Baixar arquivo
                </a>
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
