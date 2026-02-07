import type { BelongsToListConditionalStep } from '@clickmax/flows-sdk'
import { SelectContact } from '@/entities/lead/ui/select-contact'

type BelongsProps = {
  data: BelongsToListConditionalStep
  onChange: (updatedData: Partial<BelongsToListConditionalStep>) => void
}

export function BelongsToList({ onChange, data }: BelongsProps) {
  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <SelectContact
          onValueChange={(id) => onChange({ listId: id })}
          defaultValue={data.listId}
        />
      </div>
    </div>
  )
}
