import { useTranslations } from 'next-intl'
import Image from 'next/image'

export default function TemplateFunnelCard ({
  title,
  type,
  category,
  steps,
  description,
  onSelect,
  name,
}) {
  const templateFunnelsT = useTranslations('TemplateFunnels')
  const templatePagesT = useTranslations('TemplatePages')
  const templateFunnelTypesT = useTranslations('CreateTemplateFunnel.Body.CategorySection.Types')

  return (
    <div
      onClick={onSelect}
      className="flex flex-col items-start justify-between shrink-0 min-h-[271px] max-h-[271px] max-w-[304px] min-w-[304px] p-6 rounded-2xl bg-white cursor-pointer"
    >
        <div className="flex w-full items-center gap-[15px] self-stretch">
        <div className='flex w-[50px] h-[50px] items-center justify-center rounded-full bg-gray-100'>
          <Image
            src={`/images/template-funnel-${type}.png`}
            alt={'Template Premium'}
            quality={100}
            width={25}
            height={25}
            priority
            className="object-cover"
          />
        </div>

        <h3 className="text-black-base text-base font-semibold leading-[100%] truncate">
          {name.replace(/\*/g, '')}<br />
          <span className='text-[12px] text-gray-600'>{templateFunnelTypesT(title)}</span>
        </h3>
      </div>

      <div className='flex flex-col w-full'>
        <div className='flex flex-col items-start mb-6 w-full gap-[17px]'>
          <span className='text-gray-600 text-right text-[10px] font-semibold leading-[140%] tracking-[0.4px] uppercase'>
            {`${templateFunnelsT('Body.Cards.funnel')} ${steps} ${templateFunnelsT('Body.Cards.steps')}`}
          </span>

          <p className='flex text-gray-900 text-[13px] max-h-[40px] max-w-[256px] font-medium leading-[140%] overflow-hidden line-clamp-2'>
            {description}
          </p>
        </div>

        <div className='flex items-center pt-[10px] justify-between border-t border-gray-200 w-full self-stretch min-h-[43px]'>
          <span className='text-black-base text-[13px] font-semibold leading-[138%] cursor-pointer'>
            {templateFunnelsT('Body.Cards.selectButton')}
          </span>

          {category === 'premium' && (
            <div className='flex items-center justify-between overflow-hidden gap-2 p-2 rounded-md bg-[#EEE9FF] transition-all duration-300 ease-in-out w-8 h-8 hover:w-[105px]'>
              <Image
                src={'/images/template-premium.png'}
                alt={'Template Premium'}
                quality={100}
                width={15}
                height={15}
                priority
                className="object-cover"
              />

              <span className="text-clip overflow-hidden text-right text-sm font-bold text-primary-800 uppercase leading-[140%] tracking-[0.28px] cursor-default">
                {templatePagesT('Body.Cards.premium')}
              </span>
            </div>
          )}

          {category === 'special' && (
            <div className='flex items-center justify-between overflow-hidden gap-2 p-2 rounded-md bg-[#A3FEFE] transition-all duration-300 ease-in-out w-8 h-8 hover:w-[105px]'>
              <Image
                src={'/images/template-exclusive.png'}
                alt={'Template Special'}
                quality={100}
                width={15}
                height={15}
                priority
                className="object-cover"
              />

              <span className="text-clip overflow-hidden text-right text-sm font-bold text-[#011F1F] uppercase leading-[140%] tracking-[0.28px] cursor-default">
                {templatePagesT('Body.Cards.special')}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
