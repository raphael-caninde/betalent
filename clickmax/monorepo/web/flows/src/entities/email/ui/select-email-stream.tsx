import type { SafeEmailSenderSignaturesSchema } from '@clickmax/hermes-sdk'
import type { ComponentPropsWithoutRef } from 'react'
import * as uuid from 'uuid'
import { useGetSenderSignaturesQuery } from '@/entities/email/model/use-get-senders-signatures-query'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

export interface SelectEmailStreamProps
  extends Omit<ComponentPropsWithoutRef<typeof Select>, 'onValueChange'> {
  onValueChange?(value: SafeEmailSenderSignaturesSchema): void
}

export function SelectEmailStream({
  onValueChange,
  defaultValue,
  ...props
}: SelectEmailStreamProps) {
  const { data: senders } = useGetSenderSignaturesQuery()

  const onChange = (newValue: string) => {
    if (!newValue || !onValueChange || !senders) return

    const data = senders.data.find((s) => s.id === newValue)

    if (data) onValueChange(data)
  }

  const { t } = useLocalTranslation('entities.email')

  return (
    <Select
      {...props}
      onValueChange={onChange}
      defaultValue={defaultValue === uuid.NIL ? '' : defaultValue}
    >
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder={t('placeholder')} />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh]">
        {senders?.data.map((sender) => (
          <SelectItem key={sender.id} value={sender.id} className="rounded-xl">
            {sender.emailAddress}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
