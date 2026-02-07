import type { MatchLeadAttributeConditionalStep } from '@clickmax/flows-sdk'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { getLeadAttributesOptions } from '@/shared/lib/lead-attributes'
import { Input } from '@/shared/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'

type MatchLeadProps = {
  data: MatchLeadAttributeConditionalStep
  onChange: (updatedData: Partial<MatchLeadAttributeConditionalStep>) => void
}

const LeadAttributesOptions = getLeadAttributesOptions()

export function MatchLeadAttribute({ data, onChange }: MatchLeadProps) {
  const { t } = useLocalTranslation('workflowFeatures.setupConditional.matchLeadAttribute')

  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <Select defaultValue={data.name} onValueChange={(value) => onChange({ name: value })}>
          <SelectTrigger variant="dashed">
            <SelectValue placeholder={t('attributePlaceholder')} />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              {LeadAttributesOptions.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-row gap-2">
        <Input
          type="text"
          defaultValue={data.value as string}
          placeholder={t('valuePlaceholer')}
          onChange={(e) => onChange({ value: e.target.value })}
        />
      </div>
    </div>
  )
}
