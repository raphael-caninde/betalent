import type { ParseKeys } from 'i18next'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { BrowserWeb, ConditionalPage, ShoppingCartPage, ThankYouPage } from '@/shared/ui/icons'

export function NodeInfoText({ children, className }: WindComponent) {
  return (
    <p
      className={cn(
        'text-center font-inter font-medium text-lg text-neutral-dark leading-[140%]',
        className,
      )}
    >
      {children}
    </p>
  )
}

export function NodeInfo({ children, className }: WindComponent) {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-1 rounded-b-3xl border-b border-b-gray-300 bg-neutral-ultra-light p-4 shadow-nodeNew',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function NodeTypeInfo({ nodeType, isLoading }: { nodeType?: string; isLoading: boolean }) {
  const { t } = useTranslation()

  function getTypeIcon(type: string) {
    const typeIcons: Record<string, JSX.Element> = {
      presell: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      upsell: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      captura: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      downsell: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      advertorial: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      obrigado: <ThankYouPage className="h-3 w-3 text-neutral-dark" />,
      quiz: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      'termos/privacidade': <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      bloco: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      all: <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      'my-pages': <BrowserWeb className="h-3 w-3 text-neutral-dark" />,
      conditional: <ConditionalPage className="h-3 w-3 text-neutral-dark" />,
      checkout: <ShoppingCartPage className="h-3 w-3 text-neutral-dark" />,
      vendas: <ShoppingCartPage className="h-3 w-3 text-neutral-dark" />,
    }

    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#F4F5F5] text-neutral-dark">
        {typeIcons[type] || <BrowserWeb />}
      </span>
    )
  }

  return (
    <div>
      {isLoading ? (
        <div className="h-3 w-20 animate-pulse rounded bg-gray-300" />
      ) : (
        <div className="flex items-center justify-center">
          {getTypeIcon(nodeType?.toLowerCase() || '')}
          <p className="font-inter font-normal text-neutral-dark leading-[150%]">
            {t(`pageTypes.${nodeType?.toLowerCase()}` as ParseKeys)}
          </p>
        </div>
      )}
    </div>
  )
}
