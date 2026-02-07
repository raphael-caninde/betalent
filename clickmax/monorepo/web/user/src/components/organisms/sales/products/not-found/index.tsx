import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { EmptyState } from '@/components/molecules/empty-state'
import {
  salesDrawerFiltersActions,
  salesDrawerFiltersStore,
} from '@/store/ducks/sales-drawer-filters'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products', { returnObjects: true })

  const { activeFiltersCount } = useSnapshot(salesDrawerFiltersStore)

  return (
    <EmptyState title={activeFiltersCount > 0 ? t.emptyFilter : t.empty}>
      {activeFiltersCount > 0 && (
        <Button
          size="small"
          variant="ghost"
          className="mt-4 flex items-center gap-3 text-nowrap"
          onClick={() => {
            void salesDrawerFiltersActions.reset()
          }}
        >
          {t.resetFilter}
        </Button>
      )}
    </EmptyState>
  )
}
