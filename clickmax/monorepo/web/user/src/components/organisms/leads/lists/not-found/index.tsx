import { Button, Icons as IconsDS } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'
import { openCreateListModal } from '@/store/modals/open-modals'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Lists.NotFound', { returnObjects: true })

  return (
    <EmptyState title={t.titleLists} subtitle={t.create}>
      <Button
        size="small"
        className="mt-4 flex items-center gap-3 text-nowrap"
        onClick={() => {
          void openCreateListModal()
        }}
      >
        {t.add}
        <div className="rounded-full bg-slate-12 p-[6px]">
          <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
        </div>
      </Button>
    </EmptyState>
  )
}
