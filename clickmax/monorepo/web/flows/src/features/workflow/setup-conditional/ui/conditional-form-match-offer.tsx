import type { MatchOfferConditionalStep } from '@clickmax/flows-sdk'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'

type MatchOfferProps = {
  onChange: (updatedData: Partial<MatchOfferConditionalStep>) => void
}

export function MatchOffer({ onChange }: MatchOfferProps) {
  return (
    <div className="flex w-full flex-col gap-4 pt-2">
      <div className="flex flex-row gap-2">
        <Select defaultValue="purchased">
          <SelectTrigger variant="dashed">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              <SelectItem value="purchased">Comprou</SelectItem>
              <SelectItem value="not-purchased">Nao comprou</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select defaultValue="product" onValueChange={(value) => onChange({ productId: value })}>
          <SelectTrigger variant="dashed">
            <SelectValue placeholder="Selecione a etiqueta" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={'product'}>produto</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
