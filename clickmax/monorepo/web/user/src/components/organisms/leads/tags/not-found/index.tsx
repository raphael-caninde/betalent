import { Button, Icons as IconsDS } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'
import { openCreateTagModal } from '@/store/modals/open-modals'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Tags.NotFound', { returnObjects: true })

  return (
    <EmptyState title={t.title} subtitle={t.subtitle}>
      <Button
        size="small"
        className="mt-4 flex items-center gap-3 text-nowrap"
        onClick={() => {
          void openCreateTagModal()
        }}
      >
        {t.addTag}
        <div className="rounded-full bg-slate-12 p-[6px]">
          <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
        </div>
      </Button>
    </EmptyState>
  )
}
