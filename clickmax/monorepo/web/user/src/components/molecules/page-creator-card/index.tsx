import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'

export default function PageCreatorCard({ onNewPage }: { onNewPage: () => void }) {
  const { t: translations } = useTranslation()
  const templatePagesT = translations('TemplatePages', { returnObjects: true })

  return (
    <button
      type="button"
      className="flex min-w-[304px] max-w-[304px] cursor-pointer flex-col items-start gap-3 rounded-2xl bg-white transition-all duration-700 ease-in-out"
      onClick={onNewPage}
    >
      <div className="flex max-h-[314px] min-h-[314px] w-full flex-col items-center overflow-hidden rounded-t-2xl bg-gray-100 px-6 pt-6 pb-0">
        <img
          src={'/images/template/plus.png'}
          alt={templatePagesT.Body.Cards.NewPageCard.title}
          width={216}
          height={227}
          className="flex h-full w-full rounded-t-2xl bg-no-repeat object-cover shadow-[8px_10px_7.4px_-4px_rgba(0,0,0,0.10)]"
        />
      </div>

      <div className="flex h-full w-full flex-col gap-4 p-4 pb-6">
        <h3 className="-tracking-[0.36px] font-semibold text-black-base text-sm leading-[120%]">
          {templatePagesT.Body.Cards.NewPageCard.title}
        </h3>

        <Button
          onClick={onNewPage}
          className="mt-auto flex h-12 min-w-full items-center justify-center border border-gray-400 bg-white text-black-base"
        >
          {templatePagesT.Body.Cards.NewPageCard.button}
        </Button>
      </div>
    </button>
  )
}
