import { cn } from '@/utils/classnames'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

export default function TemplatePageCard ({
  showPackImages,
  category,
  type,
  title,
  images,
  mainColor,
  onSelect,
  onPreview,
}) {
  const templatePagesT = useTranslations('TemplatePages')

  return (
    <div
      className='flex flex-col gap-3 items-center justify-center min-w-[304px] max-w-[304px] rounded-2xl bg-white group duration-700 ease-in-out transition-all'
    >
      <div
        className='relative w-full min-h-[314px] max-h-[314px] pt-6 px-6 pb-0 flex justify-between items-end self-stretch flex-col rounded-t-2xl overflow-hidden duration-700 ease-in-out z-10 pointer-events-none'
        style={{ background: `linear-gradient(to bottom, #${mainColor}, rgba(0, 0, 0, 1))` }}
      >
        {!showPackImages && (
          <Image
            src={images[0]}
            alt={templatePagesT('Body.Cards.imageAlt')}
            quality={100}
            width={216}
            height={227}
            priority
            className="flex items-start justify-start self-stretch min-w-full min-h-full rounded-t-2xl bg-no-repeat shadow-box-shadow z-20 object-cover object-top"
          />
        )}

        {showPackImages && (
          <>
            <Image
              src={images[1]}
              alt={templatePagesT('Body.Cards.imageAlt')}
              quality={100}
              width={216}
              height={159}
              priority
              className=" flex items-start justify-start absolute top-5 right-5 bottom-0 min-w-[211px] min-h-[159px] rounded-t-2xl shadow-box-shadow object-cover object-top z-20"
            />

            <Image
              src={images[0]}
              alt={templatePagesT('Body.Cards.imageAlt')}
              quality={100}
              width={259}
              height={234}
              priority
              className="flex items-start justify-start absolute right-5 bottom-0 min-w-[254px] min-h-[234px] max-h-[234px] rounded-lg bg-no-repeat shadow-box-shadow z-30 object-cover object-top"
            />
          </>
        )}
      </div>

      <div className="flex flex-col items-center justify-center w-full p-4 pb-6 gap-4">
        <div className='flex w-full items-start justify-between'>
          <div className='flex flex-col gap-2 items-start max-w-[256px] min-w-[50px]'>
            <span className='flex text-start text-[9px] font-semibold uppercase leading-[140%] tracking-[0.36px] text-black-base'>
              {type}
            </span>

            <h3 className="w-full overflow-hidden truncate text-sm font-semibold leading-[120%] -tracking-[0.36px] text-black-base">
              {title}
            </h3>
          </div>

          {category === 'premium' && (
            <div className='flex h-8 w-8 min-w-[32px] max-w-full items-center justify-between gap-1 overflow-hidden rounded-md bg-[#EEE9FF] p-2 transition-all duration-300 ease-in-out hover:w-[105px] hover:min-w-[105px]'>
              <Image
                src={'/images/template-premium.png'}
                alt={templatePagesT('Body.Cards.premiumImageAlt')}
                quality={100}
                width={15}
                height={15}
                priority
                className="object-cover"
              />

              <span className="cursor-default overflow-hidden text-clip text-right text-sm font-bold uppercase leading-[140%] tracking-[0.28px] text-primary-800">
                {templatePagesT('Body.Cards.premium')}
              </span>
            </div>
          )}

          {category === 'special' && (
            <div className='flex h-8 w-8 min-w-[32px] max-w-full items-center justify-between gap-1 overflow-hidden rounded-md bg-[#A3FEFE] p-2 transition-all duration-300 ease-in-out hover:w-[105px] hover:min-w-[105px]'>
              <Image
                src={'/images/template-exclusive.png'}
                alt={templatePagesT('Body.Cards.specialImageAlt')}
                quality={100}
                width={15}
                height={15}
                priority
                className="object-cover"
              />

              <span className="cursor-default overflow-hidden text-clip text-right text-sm font-bold uppercase leading-[140%] tracking-[0.28px] text-[#011F1F]">
                {templatePagesT('Body.Cards.special')}
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-between w-full">
          <Button
            type='button'
            onClick={onSelect}
            className={cn('flex items-center w-full justify-center min-w-[130px] max-w-[272px] h-12 bg-white text-black-base border border-gray-400', onPreview && 'max-w-[130px]')}
          >
            {templatePagesT('Body.Cards.useButton')}
          </Button>

          {onPreview &&
            <Button
              type='button'
              onClick={onPreview}
              className='flex items-center justify-center min-w-[130px] max-w-[130px] h-12 bg-white text-black-base border border-gray-400'
            >
              {templatePagesT('Body.Cards.previewButton')}
            </Button>
          }
        </div>
      </div>
    </div>
  )
}
