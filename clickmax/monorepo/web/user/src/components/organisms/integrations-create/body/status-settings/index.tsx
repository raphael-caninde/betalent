import { Input, Label, SectionBox } from '@clickmax/ui'
import Switch from '@/components/atoms/switch'

interface StatusSettingsProps {
  register: any
  setValue: (name: string, value: any) => void
  watch: (name: string) => any
  errors: any
  t: any
}

export default function StatusSettings({
  register,
  setValue,
  watch,
  errors,
  t,
}: StatusSettingsProps) {
  return (
    <SectionBox.Assembled title={t.data} subtitle={t.dataDescription} rootClassName="py-8">
      <div className="mb-10 flex flex-col gap-4">
        <Label htmlFor="name" className="font-medium">
          {t.In.nameLabel} <small className="text-base text-primary-800">*</small>{' '}
        </Label>
        <Input.Field
          id="name"
          placeholder={t.In.namePlaceholder}
          error={'name' in errors}
          {...register('name')}
        />
      </div>
      <div className="flex items-center justify-between">
        <div>
          <Label htmlFor="active" className="font-medium">
            {t.In.statusLabel}
          </Label>
          <p className="font-medium text-gray-500 text-xs">{t.In.statusPlaceholder}</p>
        </div>
        <Switch
          id="active"
          enabled={watch('active')}
          onChange={(e) => {
            setValue('active', e)
          }}
        />
      </div>
    </SectionBox.Assembled>
  )
}
