import type { MatchReplyConditionalStep } from '@clickmax/flows-sdk'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

type MatchReplyProps = {
  data: MatchReplyConditionalStep | undefined
  onChange: (updatedData: Partial<MatchReplyConditionalStep>) => void
}

export function MatchReply({ data }: MatchReplyProps) {
  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <Select defaultValue="hours">
          <SelectTrigger variant="dashed">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="seconds">{data?.responseValue || ''}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
