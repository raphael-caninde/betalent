import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useGetDrawerPages } from '../model/hooks/use-drawer-query'

interface SelectPageProps extends React.ComponentPropsWithoutRef<typeof Select> {
  funnelId: string
}

export function SelectPage({ funnelId, ...props }: SelectPageProps) {
  const { data: pages } = useGetDrawerPages(funnelId)
  const { t } = useLocalTranslation('shared.select')
  return (
    <Select {...props}>
      <SelectTrigger>
        <SelectValue placeholder={t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent>
        {pages?.map((page) => (
          <SelectItem key={page.id} value={page.id}>
            {page.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
