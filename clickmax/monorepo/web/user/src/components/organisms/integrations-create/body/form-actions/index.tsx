import { Button, Label } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'

interface FormActionsProps {
  typeIntegration: string
  defaultIntegration: string
  platformIntegrationsCircle: string
  platformIntegrationsWithMoreOneStep: string
  receiveLeadsIntegrations: string[]
  isButtonDisabled: boolean
  isCreateIntegrationPending: boolean
  t: any
}

export default function FormActions({
  typeIntegration,
  defaultIntegration,
  platformIntegrationsCircle,
  platformIntegrationsWithMoreOneStep,
  receiveLeadsIntegrations,
  isButtonDisabled,
  isCreateIntegrationPending,
  t,
}: FormActionsProps) {
  const shouldShowCompleteInfo =
    (defaultIntegration === typeIntegration ||
      defaultIntegration === platformIntegrationsCircle ||
      defaultIntegration === platformIntegrationsWithMoreOneStep) &&
    !receiveLeadsIntegrations.includes(typeIntegration) &&
    typeIntegration !== 'notadoinfoprodutor'

  if (shouldShowCompleteInfo) {
    return (
      <div className="flex w-full justify-between pr-6">
        <span className="flex items-center gap-2">
          {isButtonDisabled ? <Icons.CheckCircleFilled2 /> : <Icons.CheckCircle />}
          <Label className="font-semibold">{t.In.WebHook.InitialAction.completeinformations}</Label>
        </span>
        <Button
          type="submit"
          disabled={isButtonDisabled}
          className="h-12 min-w-[288px] font-semibold text-sm"
        >
          {t.createWebhook}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex justify-end pr-6">
      <Button
        type="submit"
        disabled={isCreateIntegrationPending}
        className="h-12 min-w-[288px] font-semibold text-sm"
      >
        {t.create}
      </Button>
    </div>
  )
}
