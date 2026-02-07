import { useMemo } from 'react'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Chip } from '@/shared/ui/chip'
import {
  AriakitSelect,
  AriakitSelectItem,
  AriakitSelectPopover,
  AriakitSelectRoot,
} from '@/shared/ui/select'
import { useGetTagListQuery } from '../model/use-get-tag-query'

type SelectTagListProps = OverrideSelect<string[], string[]> & {
  placeholder?: string
}

export function SelectTagList({
  placeholder,
  value,
  defaultValue,
  onValueChange,
  ...props
}: SelectTagListProps) {
  const { data: tagList } = useGetTagListQuery()

  const selectedTags = useMemo(() => {
    if (!value?.length || !tagList?.length) return []

    return tagList.filter((tag) => value.includes(tag.id))
  }, [value, tagList])

  function onDeleteTag(tagId: string) {
    if (!value?.length) return

    onValueChange(value.filter((t) => t !== tagId))
  }
  const { t } = useLocalTranslation('shared.select')

  return (
    <div className="flex h-full w-full flex-col space-y-4">
      <AriakitSelectRoot value={value ?? []} setValue={onValueChange} {...props}>
        <AriakitSelect placeholder={placeholder ?? t('defaultLabel')} className="rounded-xl">
          {selectedTags.map((tag) => tag.name).join(', ')}
        </AriakitSelect>
        <AriakitSelectPopover className="max-h-[40vh]">
          {tagList?.map((tag) => (
            <AriakitSelectItem
              key={tag.id}
              value={tag.id}
              onClick={(event) => {
                event.preventDefault()
                if (!value?.includes(tag.id)) {
                  onValueChange([...(value ?? []), tag.id])
                }
              }}
            >
              {tag.name}
            </AriakitSelectItem>
          ))}
        </AriakitSelectPopover>
      </AriakitSelectRoot>

      <div className="flex flex-wrap gap-2">
        {selectedTags.map((tag) => (
          <Chip
            key={tag.id}
            badgeColor={tag.color}
            size="medium"
            onDelete={() => onDeleteTag(tag.id)}
          >
            {tag.name}
          </Chip>
        ))}
      </div>
    </div>
  )
}
