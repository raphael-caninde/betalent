import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  normalizeActionTagId,
  type TagActionStep,
} from '@/entities/workflow/lib/step-helpers/action/tag'
import { TagActionBox, TagActionDetail, TagActionTitle } from '@/entities/workflow/ui/tag-action'
import { useStepTagList } from '@/features/workflow/step-base/model/step-data/use-step-tag-list'
import { Chip } from '@/shared/ui/chip'

interface AddTagProps {
  step: OptionalStep<TagActionStep>
}

export function TagAction({ step }: AddTagProps) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.action.steps.tag',
  })
  const { data } = useStepTagList()

  const tagIds = useMemo(() => normalizeActionTagId(step?.input?.tagId), [step?.input?.tagId])
  const action = step.action ?? 'addTag'

  const selectedTags = data?.filter((tag) => tagIds.includes(tag.id)) ?? []

  return (
    <TagActionBox>
      <TagActionTitle>{t(action)}</TagActionTitle>
      <TagActionDetail>
        {selectedTags.map((tag) => (
          <Chip key={tag.id} badgeColor={tag.color} size="small">
            {tag.name}
          </Chip>
        ))}
      </TagActionDetail>
    </TagActionBox>
  )
}
