import type { SendEmailMessageStep, SendEmailMessageStepInput } from '@clickmax/flows-sdk'
import type { SafeEmailSenderSignaturesSchema } from '@clickmax/hermes-sdk'
import { Button } from '@clickmax/ui/button'
import NiceModal from '@ebay/nice-modal-react'
import { Trans } from 'react-i18next'
import { SelectEmailStream } from '@/entities/email/ui/select-email-stream'
import type { EmailStepButton } from '@/entities/workflow/lib/workflow-helpers'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { openEmailEditorDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'
import { Edit, InfoOutlined } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetLabel,
  SheetSubtitle,
  SheetTitle,
} from '@/shared/ui/sheet'
import { Tooltip } from '@/shared/ui/tooltip'
import { PopoverButton } from './popover-button'

export const SetupEmailDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { visible, close } = useSheet()
  const { updateEmailStep, getStepById } = useWorkflowStep()
  const step = getStepById<SendEmailMessageStep>(stepId)
  const { edit } = useFlowDefaultData('emailSenderData')

  const handleUpdateStep = (input: DeepPartial<Omit<SendEmailMessageStepInput, 'type'>>) =>
    updateEmailStep(stepId, {
      input: { ...input, message: { ...input.message } },
    })

  const handleChangeSender = (sender: SafeEmailSenderSignaturesSchema) => {
    edit({ senderSignatureId: sender.id })
    handleUpdateStep({ emailSenderSignatureId: sender.id })
  }

  const handleChangeSubject = (subject: string) => handleUpdateStep({ message: { subject } })
  const handleChangeEmailHeader = (emailHeader: string) =>
    updateEmailStep(stepId, { meta: { data: { emailHeader } } })

  const data = step?.meta?.data as { buttons: EmailStepButton[] } | undefined
  const buttonsData = data?.buttons ?? []

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.setupDrawer')

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="left" className="pt-8">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between text-black-base">
            {t('title')} <Edit />
          </SheetTitle>
        </SheetHeader>

        <div className="mt-14 space-y-8 divide-y divide-gray-300">
          <div className="space-y-8">
            <SheetSubtitle className="font-semibold text-lg">{t('domainSubtitle')}</SheetSubtitle>

            <div className="space-y-4">
              <SheetLabel className="mb-4">{t('domainLabel')}</SheetLabel>

              <SelectEmailStream
                onValueChange={handleChangeSender}
                defaultValue={step?.input?.emailSenderSignatureId ?? ''}
              />

              <p className="mt-4 font-bold text-gray-600 text-xs">
                <Trans
                  t={t}
                  i18nKey="domainLink_Trans"
                  components={{
                    Link: <AppLink href="/domains" className="font-semibold text-primary-800" />,
                  }}
                />
              </p>
            </div>
          </div>

          <div className="space-y-8 pt-8">
            <SheetSubtitle className="font-semibold text-lg">{t('subjectLabel')}</SheetSubtitle>

            <div>
              <SheetLabel htmlFor="title" className="mb-4 flex items-center gap-1">
                {t('subjectLabel')}
                <Tooltip
                  title={t('subjectLabel')}
                  message={t('subjectTooltip')}
                  side="right"
                  className="max-w-80"
                >
                  <div>
                    <InfoOutlined className="text-gray-500" />
                  </div>
                </Tooltip>
              </SheetLabel>

              <Input
                id="title"
                placeholder={t('subjectPlaceholder')}
                onChange={(e) => handleChangeSubject(e.target.value)}
                defaultValue={step?.input?.message?.subject ?? ''}
              />
            </div>

            <div>
              <SheetLabel htmlFor="preHeader" className="mb-4 flex items-center gap-1">
                {t('emailHeader')}
              </SheetLabel>

              <Input
                id="preHeader"
                placeholder={t('emailHeaderPlaceholder')}
                onChange={(e) => handleChangeEmailHeader(e.target.value)}
                defaultValue={String((step?.meta?.data as any)?.emailHeader ?? '')}
              />
            </div>

            <Button
              onClick={() => {
                void openEmailEditorDrawer({ stepId })
              }}
              size="large"
              type="button"
            >
              {t('editContentButton')}
            </Button>

            {buttonsData.length > 0 && (
              <div className="mt-[42px] space-y-4 border-gray-300 border-t pt-8 pb-[6px]">
                <SheetLabel htmlFor="title" className="mb-4 flex items-center gap-1">
                  {t('linksLabel')}
                </SheetLabel>
                {buttonsData.map((button, index) => (
                  <PopoverButton
                    key={index}
                    buttonHref={button.href}
                    buttonLabel={button.label}
                    buttonIndex={index}
                    stepId={stepId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
