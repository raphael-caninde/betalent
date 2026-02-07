import { Button, Input, Label, SectionBox } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import { findCheckoutLogo } from '@/utils/find-checkout-logo'

interface WebhookConfigurationProps {
  typeIntegration: string
  platformIntegrationsCircle: string
  platformIntegrationsWithMoreOneStep: string
  integrationsWithMoreOneStep: string[]
  register: any
  errors: any
  onIntegrationTest: () => void
  isTestIntegrationPending: boolean
  t: any
}

export default function WebhookConfiguration({
  typeIntegration,
  platformIntegrationsCircle,
  platformIntegrationsWithMoreOneStep,
  integrationsWithMoreOneStep,
  register,
  errors,
  onIntegrationTest,
  isTestIntegrationPending,
  t,
}: WebhookConfigurationProps) {
  return (
    <SectionBox.Assembled title={t.setting} subtitle={t.settingDescription} rootClassName="py-8">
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

      <Label htmlFor="webhook" className="flex w-full items-center gap-1 font-medium">
        {t.In.WebHook.title} <small className="text-base text-primary-800">*</small>{' '}
        <Tooltip message={t.tooltipPlaceholder} side="right" className="max-w-xs">
          <Icons.CircleInfo />
        </Tooltip>
      </Label>

      <p
        className="font-medium text-gray-500 text-sm"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
        dangerouslySetInnerHTML={{
          __html: t.In.WebHook.subtitle.replace(
            '/type/',
            `<span style="text-transform: capitalize">${typeIntegration}</span>`,
          ),
        }}
      />

      <Input.Field
        id="webhook"
        placeholder={t.In.WebHook.placeholder}
        error={'url' in errors}
        {...register('url')}
        className="my-4"
      />

      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="rounded-lg border border-gray-200 border-solid">
            {findCheckoutLogo('clickmax')}
          </span>
          {typeIntegration === 'circle' && (
            <div className="flex items-center gap-4">
              <Icons.ArrowRightIntegration width={16} height={12} />
              {findCheckoutLogo(platformIntegrationsCircle)}
            </div>
          )}
          {integrationsWithMoreOneStep.includes(typeIntegration) && (
            <div className="flex items-center gap-4">
              <Icons.ArrowRightIntegration width={16} height={12} />
              {findCheckoutLogo(platformIntegrationsWithMoreOneStep)}
            </div>
          )}
          <Icons.ArrowRightIntegration width={16} height={12} />
          {findCheckoutLogo(typeIntegration)}
        </div>
        <Button
          onClick={onIntegrationTest}
          variant="outlined"
          type="button"
          className="h-[48px] min-w-[184px] font-semibold text-sm"
          disabled={isTestIntegrationPending}
        >
          {t.In.WebHook.InitialAction.testingbutton}
        </Button>
      </div>
    </SectionBox.Assembled>
  )
}
