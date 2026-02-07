import type { TagAppliedConditionalStep } from '@clickmax/flows-sdk'
import { SelectTag } from '@/entities/tag/ui/select-tag'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

type TagProps = {
  data: TagAppliedConditionalStep | undefined
  onChange: (updatedData: Partial<TagAppliedConditionalStep>) => void
}

export function TagApplied({ data, onChange }: TagProps) {
  const { t } = useLocalTranslation('workflowFeatures.setupConditional.tagApplied')
  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        {/* <Select defaultValue='is'>
          <SelectTrigger variant='dashed'>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              <SelectItem value='is'>É</SelectItem>
              <SelectItem value='is-not'>Não é</SelectItem>
              <SelectItem value='contains'>Contém</SelectItem>
              <SelectItem value='does-not-contain'>Não contém</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select> */}

        <SelectTag
          placeholder={t('placeholder')}
          defaultValue={data?.tagId ?? undefined}
          onValueChange={(id) => onChange({ tagId: id })}
        />
      </div>
    </div>
  )
}
