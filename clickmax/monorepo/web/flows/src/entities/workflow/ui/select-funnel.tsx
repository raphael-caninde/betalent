import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useGetDrawerFunnels } from '../model/hooks/use-drawer-query'

interface SelectFunnelProps extends React.ComponentPropsWithoutRef<typeof Select> {
  projectId?: string
}

export function SelectFunnel({ projectId, ...props }: SelectFunnelProps) {
  const { data: funnels } = useGetDrawerFunnels(projectId)
  const { t } = useLocalTranslation('shared.select')
  return (
    <Select {...props}>
      <SelectTrigger className="w-full truncate rounded-xl">
        <SelectValue placeholder={t('defaultLabel')} className="truncate" />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh] max-w-[600px]">
        {funnels?.map((funnel) => (
          <SelectItem key={funnel.id} value={funnel.id} className="truncate rounded-xl">
            {funnel.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
