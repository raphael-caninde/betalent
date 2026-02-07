import type { Step } from '@clickmax/flows-sdk'
import type {
  CreateMessageSchemaAnyOf,
  CreateMessageSchemaAnyOfOnenine,
} from '@clickmax/hermes-sdk'
import { Button, ErrorField, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { v4 } from 'uuid'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useCreateFlowMutation, useEditFlowMutation } from '@/services/flows/use-flow-mutation'
import { useCreateMessageMutation } from '@/services/hermes/use-hermes-mutation'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetHeader, SheetSubtitle, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

const messageTypes = [{ type: 'telegram', disabled: true }, { type: 'whatsapp' }, { type: 'email' }]

const icons = {
  telegram: <Icons.TelegramRounded width={32} height={32} className="text-gray-400" />,
  whatsapp: <Icons.WhatsappRounded width={32} height={32} />,
  email: <Icons.EmailRounded width={32} height={32} />,
}

interface MessagesFromListDrawerProps {
  listId: string
  name: string
  type?: 'single' | 'automation'
  project: {
    allProjectList: any
    projectSelected: string
  }
}

const createMessageSchema = z
  .object({
    messageName: z.string().min(1, 'messageName'),
    type: z.literal('single'),
    messageType: z.enum(['whatsapp', 'telegram', 'email'], { message: 'messageType' }),
    emailSubject: z.string().optional(),
  })
  .refine(
    (data) =>
      data.messageType !== 'email' || (data.emailSubject && data.emailSubject.trim() !== ''),
    {
      message: 'emailSubject',
      path: ['emailSubject'],
    },
  )

export const MessagesFromListDrawer = NiceModal.create(
  ({ listId, type = 'single' }: MessagesFromListDrawerProps) => {
    const { visible, close } = useSheet()
    const handleClose = () => close()

    const navigate = useNavigate()
    const { projectId, orgSlug, projectSlug } = useRouterHook()

    const { mutateAsync: createFlow } = useCreateFlowMutation()
    const { mutateAsync: editFlow } = useEditFlowMutation()
    const createMessage = useCreateMessageMutation()

    const { t: translations } = useTranslation()
    const t = translations(`Lists.CreateMessage.${type}`, {
      returnObjects: true,
    })

    const tSingleEmail = translations('Lists.CreateMessage.single', {
      returnObjects: true,
    })

    const tError = translations('Lists.CreateMessage.SchemaErrors', {
      returnObjects: true,
    })

    const { control, setValue, formState, handleSubmit, watch } = useForm({
      resolver: zodResolver(createMessageSchema),
    })

    const messageType = watch('messageType')

    useEffect(() => {
      if (!visible) return
      setValue('type', type)
    }, [visible, type])

    async function createListWorkflow(messageName: string) {
      const data = { name: messageName, projectId }
      try {
        const flow = await createFlow(data)

        const startStep = {
          id: v4(),
          input: { type: 'manual', listId },
          meta: { position: { x: 0, y: 0 } },
          type: 'trigger',
        }

        await editFlow({
          flowId: flow.id,
          editFlowBody: {
            startStepId: startStep.id,
            steps: [startStep as Step],
          },
        })

        navigate({ to: `/${orgSlug}/creator/automations/${projectSlug}/${flow.id}/editor` })
      } catch (_error) {
        appToast.error({
          title: 'error',
          description: t.errorMsg,
        })
      }
    }

    async function createListMessage(type: string, name: string, emailSubject?: string) {
      const schema =
        type === 'whatsapp'
          ? {
              ...whatsappSchema,
              name: name,
              listIds: [listId],
            }
          : {
              ...emailSchema,
              name: name,
              listIds: [listId],
              emailSubject: emailSubject,
            }

      try {
        const message = await createMessage.mutateAsync(
          schema as CreateMessageSchemaAnyOf | CreateMessageSchemaAnyOfOnenine,
        )
        handleClose()
        type === 'whatsapp' &&
          navigate({ to: `/${orgSlug}/creator/messages/edit/whatsapp/${message.id}/` })
        type === 'email' &&
          navigate({ to: `/${orgSlug}/creator/messages/edit/email/${message.id}/` })
      } catch (_error) {
        appToast.error({
          title: 'error',
          description: t.errorMsg,
        })
      }
    }

    const onSubmit = handleSubmit(async ({ ...formData }) => {
      try {
        if (type === 'single') {
          await createListMessage(formData.messageType, formData.messageName, formData.emailSubject)
          handleClose()
          return
        }

        await createListWorkflow(formData.messageName)
        handleClose()
      } catch (_error) {
        appToast.error({
          title: 'error',
          description: t.errorMsg,
        })
      }
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent side="right" className="flex h-full flex-col pr-12 sm:max-w-[490px]">
          <SheetHeader>
            <SheetTitle>
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-[22px] text-black-base leading-[120%]">
                  {t.title}
                </p>
              </div>
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={onSubmit} className="mt-[46px] space-y-6">
            <div className="flex flex-col gap-4">
              <Label htmlFor="messageName" className="font-medium text-sm">
                {t.nameLabel}
              </Label>

              <Controller
                control={control}
                name="messageName"
                render={({ field, fieldState }) => (
                  <Input.Field
                    id="messageName"
                    {...field}
                    size="medium"
                    error={!!fieldState.error}
                    textError={
                      fieldState.error && tError[fieldState.error.message as keyof typeof tError]
                    }
                  />
                )}
              />

              {messageType === 'email' && (
                <>
                  <Label htmlFor="emailSubject" className="font-medium text-sm">
                    {tSingleEmail.emailSubjectLabel}
                  </Label>
                  <Controller
                    control={control}
                    name="emailSubject"
                    render={({ field, fieldState }) => (
                      <Input.Field
                        id="emailSubject"
                        {...field}
                        size="medium"
                        error={!!fieldState.error}
                        textError={
                          fieldState.error &&
                          tError[fieldState.error.message as keyof typeof tError]
                        }
                      />
                    )}
                  />
                </>
              )}
            </div>

            {type === 'single' ? (
              <div className="space-y-4">
                {'messageType' in t && <SheetSubtitle>{t.messageType}</SheetSubtitle>}

                <Controller
                  control={control}
                  name="messageType"
                  render={({ field, fieldState }) => (
                    <>
                      <div className="flex w-full items-center justify-between px-8">
                        {messageTypes.map(({ type, disabled }) => (
                          <Tooltip key={type} message={t[type as keyof typeof t]} side="bottom">
                            <button
                              type="button"
                              disabled={disabled}
                              className={cn(
                                'flex items-center justify-center rounded-lg bg-gray-base p-6 outline outline-1 outline-gray-400 transition-all hover:bg-gray-100 hover:outline-primary-600',
                                field.value === type && 'outline-2 outline-primary-800',
                                disabled && 'pointer-events-none opacity-40',
                              )}
                              onClick={() => {
                                if (disabled) return

                                field.onChange(type)
                              }}
                            >
                              {icons[type as keyof typeof icons]}
                            </button>
                          </Tooltip>
                        ))}
                      </div>
                      {fieldState.error && (
                        <ErrorField>
                          {tError[fieldState.error.message as keyof typeof tError]}
                        </ErrorField>
                      )}
                    </>
                  )}
                />
              </div>
            ) : null}

            <div className="flex w-full justify-center pt-8">
              <Button
                type="submit"
                size="large"
                variant="solid"
                colorScheme="primary"
                disabled={formState.isSubmitting}
                isLoading={formState.isSubmitting}
              >
                {t.button}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    )
  },
)

const whatsappSchema = {
  contents: [
    {
      content: '',
      format: 'text',
      order: 1,
    },
  ],
  listIds: undefined,
  mode: 'individual',
  platform: 'whatsapp',
  name,
  service: 'broadcast',
}

const emailSchema = {
  contents: [
    {
      content: '',
      format: 'html',
    },
  ],
  mode: 'individual',
  listIds: undefined,
  emailSubject: undefined,
  platform: 'email',
  name: '',
  service: 'broadcast',
  emailSenderSignatureId: undefined,
  emailStreamType: 'broadcasts',
  scheduledAt: undefined,
}
