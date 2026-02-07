import { useTranslations } from 'next-intl'
import Image from 'next/image'

export default function Content () {
  const t = useTranslations('Offer')

  return (
    <div className="hidden md:flex max-h-screen h-full w-3/5 bg-[#1B0570] relative overflow-y-hidden pt-[92px] pl-[65px]">
      <div className="w-[838px] h-[239px] opacity-40 bg-sky-400 rounded-full blur-[120px] absolute -bottom-40 left-1/2 -translate-x-1/2 z-0" />
      <div className="w-[838px] h-[239px] opacity-40 bg-sky-400 rounded-full blur-[120px] absolute -top-40 left-1/2 -translate-x-1/2 z-0" />

      <div className="flex flex-col gap-6 z-[1]">
        <h1 className="text-white text-xl md:text-4xl font-semibold leading-tight max-w-[20ch] w-full">
          {t.rich('title', {
            tag: value => <span className="text-lime-300">{value}</span>
          })}
        </h1>

        <div className="flex flex-col gap-4">
          <p className="text-white text-sm md:text-base font-semibold leading-snug max-w-[55ch] w-full">
            {t('description')}
          </p>

          <ul className="list-disc list-outside pl-4 text-slate-100 text-sm md:text-base font-semibold leading-snug max-w-[55ch] w-full">
            <li>{t('item1')}</li>
            <li>{t('item2')}</li>
            <li>{t('item3')}</li>
          </ul>
        </div>
      </div>

      <Image
        className="absolute bottom-[43px] left-1/2 -translate-x-1/2 z-[1]"
        src="/images/import-funnel.webp"
        alt="Import Funnel"
        width={959.86}
        height={405.99}
      />
    </div>
  )
}
