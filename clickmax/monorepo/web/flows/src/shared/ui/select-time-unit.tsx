import { useMemo } from 'react'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { getTimeUnitOptions, type TimeUnit } from '@/shared/lib/time-helpers'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SheetLabel } from '@/shared/ui/sheet'

type SelectTimeUnitProps = OverrideSelect<TimeUnit> & { label?: string }

export function SelectTimeUnit({ label, ...props }: SelectTimeUnitProps) {
  const options = useMemo(() => getTimeUnitOptions(), [])

  const { t } = useLocalTranslation('shared.select')

  return (
    <div>
      <SheetLabel>{label ?? t('timeUnitLabel')}</SheetLabel>
      <Select {...props}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
