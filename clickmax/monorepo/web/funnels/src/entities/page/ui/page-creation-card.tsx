import { useTranslation } from 'react-i18next'
import { NetworkBrowser } from '@/shared/ui/icons'

interface PageCreationCardProps {
  onNewBlankPage: () => void
}

export default function PageCreationCard({ onNewBlankPage }: PageCreationCardProps) {
  const { t } = useTranslation()
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })

  return (
    <button
      type="button"
      className="flex min-h-[220px] w-[197px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-[#0000001f] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-6 transition-all duration-600 ease-in-out hover:shadow-template-card"
      onClick={onNewBlankPage}
      onKeyDown={onNewBlankPage}
    >
      <div className="flex w-full max-w-[197px] flex-col items-center justify-center gap-4 rounded-lg">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00000005]">
          <NetworkBrowser className="text-neutral-base" />
        </div>

        <h3 className="font-inter font-semibold text-[18px] text-neutral-base leading-[140%]">
          {templateSelectorTranslations.card.blankTitle}
        </h3>
      </div>
    </button>
  )
}
