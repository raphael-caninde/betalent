import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

interface TemplatePageCardProps {
  showPackImages?: boolean
  category: string
  type: string
  title: string
  images: string[]
  mainColor: string
  description?: string
  onSelect: () => void
  onPreview?: () => void
}

export default function TemplatePageCard({
  showPackImages,
  category,
  type,
  title,
  images,
  mainColor,
  onSelect,
  onPreview,
}: TemplatePageCardProps) {
  const { t: translations } = useTranslation()
  const templatePagesT = translations('TemplatePages', { returnObjects: true })

  return (
    <div className="group flex min-w-[304px] max-w-[304px] flex-col items-center justify-center gap-3 rounded-2xl bg-white transition-all duration-700 ease-in-out">
      <div
        className="pointer-events-none relative z-10 flex max-h-[314px] min-h-[314px] w-full flex-col items-end justify-between self-stretch overflow-hidden rounded-t-2xl px-6 pt-6 pb-0 duration-700 ease-in-out"
        style={{
          background: `linear-gradient(to bottom, #${mainColor}, rgba(0, 0, 0, 1))`,
        }}
      >
        {!showPackImages && (
          <img
            src={images[0]}
            alt={templatePagesT.Body.Cards.imageAlt}
            width={216}
            height={227}
            className="z-20 flex min-h-full min-w-full items-start justify-start self-stretch rounded-t-2xl bg-no-repeat object-cover object-top shadow-box-shadow"
          />
        )}

        {showPackImages && (
          <>
            <img
              src={images[1]}
              alt={templatePagesT.Body.Cards.imageAlt}
              width={216}
              height={159}
              className="absolute top-5 right-5 bottom-0 z-20 flex min-h-[159px] min-w-[211px] items-start justify-start rounded-t-2xl object-cover object-top shadow-box-shadow"
            />

            <img
              src={images[0]}
              alt={templatePagesT.Body.Cards.imageAlt}
              width={259}
              height={234}
              className="absolute right-5 bottom-0 z-30 flex max-h-[234px] min-h-[234px] min-w-[254px] items-start justify-start rounded-lg bg-no-repeat object-cover object-top shadow-box-shadow"
            />
          </>
        )}
      </div>

      <div className="flex w-full flex-col items-center justify-center gap-4 p-4 pb-6">
        <div className="flex w-full items-start justify-between">
          <div className="flex min-w-[50px] max-w-[256px] flex-col items-start gap-2">
            <span className="flex text-start font-semibold text-[9px] text-black-base uppercase leading-[140%] tracking-[0.36px]">
              {type}
            </span>

            <h3 className="-tracking-[0.36px] w-full overflow-hidden truncate font-semibold text-black-base text-sm leading-[120%]">
              {title}
            </h3>
          </div>

          {category === 'premium' && (
            <div className="flex h-8 w-8 min-w-[32px] max-w-full items-center justify-between gap-1 overflow-hidden rounded-md bg-[#EEE9FF] p-2 transition-all duration-300 ease-in-out hover:w-[105px] hover:min-w-[105px]">
              <img
                src={'/images/template-premium.png'}
                alt={templatePagesT.Body.Cards.premiumImageAlt}
                width={15}
                height={15}
                className="object-cover"
              />

              <span className="cursor-default overflow-hidden text-clip text-right font-bold text-primary-800 text-sm uppercase leading-[140%] tracking-[0.28px]">
                {templatePagesT.Body.Cards.premium}
              </span>
            </div>
          )}

          {category === 'special' && (
            <div className="flex h-8 w-8 min-w-[32px] max-w-full items-center justify-between gap-1 overflow-hidden rounded-md bg-[#A3FEFE] p-2 transition-all duration-300 ease-in-out hover:w-[105px] hover:min-w-[105px]">
              <img
                src={'/images/template-exclusive.png'}
                alt={templatePagesT.Body.Cards.specialImageAlt}
                width={15}
                height={15}
                className="object-cover"
              />

              <span className="cursor-default overflow-hidden text-clip text-right font-bold text-[#011F1F] text-sm uppercase leading-[140%] tracking-[0.28px]">
                {templatePagesT.Body.Cards.special}
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full justify-between gap-3">
          <Button
            type="button"
            onClick={onSelect}
            className={cn(
              'flex h-12 w-full min-w-[130px] max-w-[272px] items-center justify-center border border-gray-400 bg-white text-black-base',
              onPreview && 'max-w-[130px]',
            )}
          >
            {templatePagesT.Body.Cards.useButton}
          </Button>

          {onPreview && (
            <Button
              type="button"
              onClick={onPreview}
              className="flex h-12 min-w-[130px] max-w-[130px] items-center justify-center border border-gray-400 bg-white text-black-base"
            >
              {templatePagesT.Body.Cards.previewButton}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
