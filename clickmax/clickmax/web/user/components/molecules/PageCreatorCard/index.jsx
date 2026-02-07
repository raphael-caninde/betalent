import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { Button } from '@clickmax/ui'

export default function PageCreatorCard ({ onNewPage }) {
  const templatePagesT = useTranslations('TemplatePages')

  return (
    <div
      className="flex flex-col items-start min-w-[304px] max-w-[304px] gap-3 rounded-2xl bg-white cursor-pointer duration-700 ease-in-out transition-all"
      onClick={onNewPage}
    >
      <div className="flex w-full min-h-[314px] max-h-[314px] pt-6 px-6 pb-0 flex-col items-center rounded-t-2xl bg-gray-100 overflow-hidden">
        <Image
          src={'/images/template/plus.png'}
          alt={templatePagesT('Body.Cards.NewPageCard.title')}
          quality={100}
          width={216}
          height={227}
          priority
          className="w-full h-full object-cover flex bg-no-repeat rounded-t-2xl shadow-[8px_10px_7.4px_-4px_rgba(0,0,0,0.10)]"
        />
      </div>

      <div className="flex flex-col h-full w-full p-4 pb-6 gap-4">
        <h3 className="text-black-base text-sm font-semibold leading-[120%] -tracking-[0.36px]">
          {templatePagesT('Body.Cards.NewPageCard.title')}
        </h3>

        <Button
          onClick={onNewPage}
          className='flex items-center justify-center min-w-full mt-auto h-12 bg-white text-black-base border border-gray-400'
        >
          {templatePagesT('Body.Cards.NewPageCard.button')}
        </Button>
      </div>
    </div>
  )
}
