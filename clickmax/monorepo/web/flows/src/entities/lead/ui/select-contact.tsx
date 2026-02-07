import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useGetContactListQuery } from '../model/use-get-contact-list-query'

export function SelectContact({ ...props }: React.ComponentPropsWithoutRef<typeof Select>) {
  const { data: items } = useGetContactListQuery()
  const { t } = useLocalTranslation('shared.select')
  return (
    <Select {...props}>
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder={t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh]">
        {items?.data.map((item) => {
          return (
            <SelectItem key={item.id} value={item.id} className="rounded-xl">
              {item.name}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
