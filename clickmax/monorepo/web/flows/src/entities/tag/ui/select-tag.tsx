import type { ComponentPropsWithoutRef } from 'react'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useGetTagListQuery } from '../model/use-get-tag-query'

interface SelectTagProps extends ComponentPropsWithoutRef<typeof Select> {
  placeholder?: string
}

export function SelectTag({ placeholder, ...props }: SelectTagProps) {
  const { data: tagList } = useGetTagListQuery()
  const { t } = useLocalTranslation('shared.select')

  return (
    <Select {...props}>
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder={placeholder ?? t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh]">
        {tagList?.map((tag) => (
          <SelectItem key={tag.id} value={tag.id} className="rounded-xl">
            {tag.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
