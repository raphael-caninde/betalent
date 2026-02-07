import { useTranslation } from 'react-i18next'
import type { PageCard } from '../model/page-contracts.js'

interface CardProps extends PageCard {
  onSelect: () => void
}

export default function TemplateCard({ name, category, type, imageUrl, onSelect }: CardProps) {
  const { t } = useTranslation()
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })

  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-[197px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#0000001f] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF]transition-all duration-600 ease-in-out hover:shadow-template-card"
    >
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-end justify-between self-stretch overflow-hidden rounded-t-2xl duration-700 ease-in-out">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={templateSelectorTranslations.card.imageAlt}
            width={204}
            height={160}
            className="z-20 h-[160px] min-w-full rounded-t-lg object-cover"
          />
        )}
      </div>

      <div className="z-10 flex w-full flex-col items-center justify-center gap-4 px-6 py-3">
        <div className="flex w-full items-start justify-between">
          <div className="flex min-w-[50px] max-w-[197px] flex-col items-start">
            <span className="flex text-start font-inter font-semibold text-[#565C61] text-[10px] leading-[150%] tracking-[0.1px]">
              {type}
            </span>

            <h3 className="w-full overflow-hidden truncate font-inter font-semibold text-neutral-ultra-dark text-sm leading-[140%]">
              {name}
            </h3>
          </div>

          {category === 'premium' && (
            <div className="group flex h-8 w-8 max-w-full items-center justify-center gap-1 overflow-hidden rounded-md bg-[#EEE9FF] transition-all duration-300 ease-in-out hover:w-[105px] group-hover:h-8 group-hover:w-8 group-hover:min-w-[105px] group-hover:justify-between">
              <img
                src={'/images/template/premium.png'}
                alt={'Template Premium'}
                width={15}
                height={15}
                className="object-cover"
              />

              <span className="hidden cursor-default overflow-hidden text-clip text-right font-bold text-primary-800 text-sm uppercase leading-[140%] tracking-[0.28px] group-hover:block">
                {templateSelectorTranslations.card.premium}
              </span>
            </div>
          )}

          {category === 'special' && (
            <div className="group flex h-8 w-8 max-w-full items-center justify-center gap-1 overflow-hidden rounded-md bg-[#A3FEFE] transition-all duration-300 ease-in-out hover:w-[105px] group-hover:h-8 group-hover:w-8 group-hover:min-w-[105px] group-hover:justify-between">
              <img
                src={'/images/template/exclusive.png'}
                alt={'Template Special'}
                width={15}
                height={15}
                className="object-cover"
              />

              <span className="hidden cursor-default overflow-hidden text-clip text-right font-bold text-[#011F1F] text-sm uppercase leading-[140%] tracking-[0.28px] group-hover:block">
                {templateSelectorTranslations.card.special}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
