import type { PageVisitedConditionalStep } from '@clickmax/flows-sdk'
import { Input } from '@/shared/ui/input'

type PageVisitedProps = {
  data: PageVisitedConditionalStep | undefined
  onChange: (updatedData: Partial<PageVisitedConditionalStep>) => void
}

export function PageVisited({ data, onChange }: PageVisitedProps) {
  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <Input
          defaultValue={data?.pageId}
          type="text"
          placeholder="URL"
          onChange={(value) => onChange({ pageId: value.target.value })}
        />
      </div>
    </div>
  )
}
