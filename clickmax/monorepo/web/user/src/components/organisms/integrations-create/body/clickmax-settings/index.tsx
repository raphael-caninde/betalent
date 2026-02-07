import { Input, Label, SectionBox } from '@clickmax/ui'

interface ClickmaxSettingsProps {
  register: any
  errors: any
  t: any
}

export default function ClickmaxSettings({ register, errors, t }: ClickmaxSettingsProps) {
  return (
    <SectionBox.Assembled title={t.setting} subtitle={t.settingDescription} rootClassName="py-8">
      <div className="mb-10 flex flex-col gap-4">
        <Label htmlFor="url" className="font-medium">
          {t.Out.url}
        </Label>
        <Input.Field
          id="url"
          size="medium"
          placeholder={t.Out.urlPlaceholder}
          error={'url' in errors}
          {...register('url')}
        />
      </div>
    </SectionBox.Assembled>
  )
}
