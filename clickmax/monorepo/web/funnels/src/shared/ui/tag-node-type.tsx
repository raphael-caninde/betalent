import type { ParseKeys } from 'i18next'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/classnames'
import { BrowserWeb, ConditionalPage, ShoppingCartPage, ThankYouPage } from './icons'

export function TagNodeType({
  nodeType,
  isLoading,
  isSelected,
}: {
  nodeType?: string
  isLoading: boolean
  isSelected?: boolean
}) {
  const { t } = useTranslation()

  function getTypeIcon(type: string) {
    const typeIcons: Record<string, JSX.Element> = {
      presell: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      upsell: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      captura: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      downsell: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      advertorial: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      obrigado: <ThankYouPage className="h-3 w-3 text-neutral-base" />,
      quiz: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      'termos/privacidade': <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      bloco: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      all: <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      'my-pages': <BrowserWeb className="h-3 w-3 text-neutral-base" />,
      conditional: <ConditionalPage className="h-3 w-3 text-neutral-base" />,
      checkout: <ShoppingCartPage className="h-3 w-3 text-neutral-base" />,
      vendas: <ShoppingCartPage className="h-3 w-3 text-neutral-base" />,
    }

    return typeIcons[type] || <BrowserWeb />
  }

  return (
    <div className="flex items-start">
      {isLoading ? (
        <div className="h-3 w-20 animate-pulse rounded bg-gray-300" />
      ) : (
        <div
          className={cn(
            'flex items-center justify-center gap-1 rounded-full bg-[#F4F5F5] px-2 py-1',
            { 'bg-transparent': isSelected },
          )}
        >
          {getTypeIcon(nodeType?.toLowerCase() || '')}
          <p className="font-inter font-normal text-[8px] text-neutral-dark uppercase leading-[150%]">
            {t(`pageTypes.${nodeType?.toLowerCase()}` as ParseKeys)}
          </p>
        </div>
      )}
    </div>
  )
}
