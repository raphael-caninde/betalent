import type { MatchStateVariableConditionalStep } from '@clickmax/flows-sdk'
import { Input } from '@/shared/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'

type MatchStateProps = {
  onChange: (updatedData: Partial<MatchStateVariableConditionalStep>) => void
}

export function MatchStateVariable({ onChange }: MatchStateProps) {
  const companies = [
    { value: '1', label: 'Company 1' },
    { value: '2', label: 'Company 2' },
    { value: '3', label: 'Company 3' },
  ]

  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <Select defaultValue="greater">
          <SelectTrigger variant="dashed">
            <SelectValue placeholder="" defaultValue={'and'} />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              <SelectItem value="greater">Maior que</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Input type="text" placeholder="R$" onChange={() => {}} />
      </div>

      <div className="flex flex-row gap-2">
        <Select onValueChange={(value) => onChange({ name: value })}>
          <SelectTrigger variant="dashed">
            <SelectValue placeholder="" />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              {companies.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
