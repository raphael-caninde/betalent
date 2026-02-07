import { Input, Label, SectionBox } from '@clickmax/ui'
import Switch from '@/components/atoms/switch'

interface BasicSettingsProps {
  typeIntegration: string
  register: any
  setValue: (name: string, value: any) => void
  watch: (name: string) => any
  errors: any
  t: any
}

export default function BasicSettings({
  typeIntegration,
  register,
  setValue,
  watch,
  errors,
  t,
}: BasicSettingsProps) {
  return (
    <SectionBox.Assembled title={t.setting} subtitle={t.settingDescription} rootClassName="py-8">
      {typeIntegration !== 'tmb' && (
        <div className="mb-10 flex flex-col gap-4">
          <Label htmlFor="token" className="font-medium">
            {typeIntegration === 'yampi' ? t.In.secretKeyWebhook : t.In.token}
          </Label>
          <Input.Field
            id="token"
            placeholder={
              typeIntegration === 'yampi' ? t.In.secretKeyWebhookPlaceholder : t.In.tokenPlaceholder
            }
            error={'token' in errors}
            {...register('token')}
          />
        </div>
      )}

      {typeIntegration === 'yampi' && (
        <>
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="alias" className="font-medium">
              {t.In.alias}
            </Label>
            <Input.Field
              id="alias"
              placeholder={t.In.aliasPlaceholder}
              error={'alias' in errors}
              {...register('alias')}
            />
          </div>
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="apiTokens" className="font-medium">
              {t.In.tokenApi}
            </Label>
            <Input.Field
              id="apiTokens"
              placeholder={t.In.tokenApiPlaceholder}
              error={'apiTokens' in errors}
              {...register('apiTokens')}
            />
          </div>
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="clientSecret" className="font-medium">
              {t.In.secretKeyApi}
            </Label>
            <Input.Field
              id="clientSecret"
              placeholder={t.In.secretKeyApiPlaceholder}
              error={'clientSecret' in errors}
              {...register('clientSecret')}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="receiveLeads" className="font-medium">
                {t.In.receiveLeadsLabel}
              </Label>
              <p className="font-medium text-gray-500 text-xs">{t.In.receiveLeadsPlaceholder}</p>
            </div>
            <Switch
              id="receiveLeads"
              enabled={watch('receiveLeads')}
              onChange={(e) => {
                setValue('receiveLeads', e)
              }}
            />
          </div>
        </>
      )}

      {typeIntegration === 'tmb' && (
        <>
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="headerKey" className="font-medium">
              {t.In.headerKey}
            </Label>
            <Input.Field
              id="headerKey"
              placeholder={t.In.headerKeyPlaceholder}
              error={'headerKey' in errors}
              {...register('headerKey')}
            />
          </div>
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="headerValue" className="font-medium">
              {t.In.headerValue}
            </Label>
            <Input.Field
              id="headerValue"
              placeholder={t.In.headerValuePlaceholder}
              error={'headerValue' in errors}
              {...register('headerValue')}
            />
          </div>
        </>
      )}
    </SectionBox.Assembled>
  )
}
