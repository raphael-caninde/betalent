'use client'

import { Drawers } from '@/constants'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetSubtitle,
} from '../../../../../molecules/Sheet'
import { modalActions } from '@/store/ducks/modal'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import CheckmarkOption from '@/components/atoms/CheckmarkOption'
import { v4 as uuidv4 } from 'uuid'
import { useRouter } from 'next/navigation'
import { Button, Input, Label, ErrorField } from '@clickmax/ui'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ListsSchema } from '@/schemas'
import { Icons, Tooltip } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { emailMessageActions } from '@/store/ducks/emailMessage'

function getDefaultValues ({ type, messageName, projectSelected }, projects) {
  const project = projects?.find(p => p.id === projectSelected)

  const data = { type, messageName, project }

  if (type === 'single') return { ...data, messageType: '' }

  return data
}

const messageTypes = [
  { type: 'telegram', disabled: true },
  { type: 'whatsapp' },
  { type: 'email' },
]

const icons = {
  telegram: (
    <Icons.TelegramRounded width={32} height={32} className="text-gray-400" />
  ),
  whatsapp: <Icons.WhatsappRounded width={32} height={32} />,
  email: <Icons.EmailRounded width={32} height={32} />,
}

async function createListWorkflow ({ messageName, project, listId }) {
  const data = { name: messageName, projectId: project.id }
  const { error: createErr, response: flow } =
    await globalActions.workflow.create(data)

  if (createErr || !flow?.id) return

  const startStep = {
    id: uuidv4(),
    type: 'trigger',
    input: { type: 'manual', listId },
    meta: { position: { x: 0, y: 0 } },
  }

  const { error: editErr } = await globalActions.workflow.edit(flow.id, {
    startStepId: startStep.id,
    steps: [startStep],
  })

  if (editErr) return

  return `/projects/${project.slug}/automations/${flow.id}/editor`
}

function createListWhatsAppMessage ({ project, messageName }) {
  whatsAppMessageActions.setItem(messageName)

  return `/projects/${project.slug}/automations/messages/whatsapp/create`
}

async function createListEmailMessage ({ project, messageName }) {
  emailMessageActions.setName(messageName)

  return `/projects/${project.slug}/automations/messages/email/create/editor`
}

function createListMessage ({ messageType, listId, listName, ...data }) {
  globalActions.lists.setCreateMessage(listId, listName)

  switch (messageType) {
    case 'whatsapp':
      return createListWhatsAppMessage(data)
    case 'email':
      return createListEmailMessage(data)
    case 'telegram':
      return null
  }
}

export default function MessagesFromListDrawer () {
  const { modal, project } = useSnapshot(globalStore)
  const { id, info } = modal
  const { allProjectList, projectSelected } = project
  const { data: projects } = allProjectList

  const isOpen = id === Drawers.MESSAGE_FROM_LIST

  const router = useRouter()

  const listId = info?.id
  const listName = info?.name
  const type = info?.type ?? 'single'

  const t = useTranslations(`Lists.CreateMessage.${type}`)
  const tError = useTranslations('Lists.CreateMessage.SchemaErrors')

  const { control, formState, handleSubmit, reset } = useForm({
    resolver: zodResolver(ListsSchema.createMessage),
  })

  useEffect(() => {
    if (!isOpen) return

    const messageName = t('messageName', { listName })
    const data = { type, messageName, projectSelected }

    reset(getDefaultValues(data, projects))
  }, [isOpen, type, listName, projectSelected, projects])

  const handleClose = () => modalActions.close()
  const onSubmit = handleSubmit(async ({ type, ...formData }) => {
    const redirect =
      type === 'single'
        ? await createListMessage({ ...formData, listId, listName })
        : await createListWorkflow({ ...formData, listId })

    if (!redirect) {
      return globalActions.toast.open({
        type: 'error',
        description: t('errorMsg'),
      })
    }

    router.push(redirect)
    handleClose()
  })

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent className="flex flex-col h-full pr-12">
        <SheetHeader>
          <SheetTitle>
            <div className="flex flex-col gap-4">
              <p className="text-black-base text-[22px] leading-[120%] font-semibold">
                {t('title')}
              </p>
            </div>
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="mt-[46px] space-y-6">
          <div className="space-y-4">
            <SheetSubtitle>{t('selectProject')}</SheetSubtitle>

            <div className="space-y-2">
              <Controller
                control={control}
                name="project"
                render={({ field, fieldState }) => (
                  <>
                    {projects?.map(option => (
                      <CheckmarkOption
                        key={option.id}
                        selected={field.value?.id === option.id}
                        onClick={() => field.onChange(option)}
                      >
                        {option.name}
                      </CheckmarkOption>
                    ))}

                    {fieldState.error
                      ? (
                      <ErrorField>
                        {tError(fieldState.error.message)}
                      </ErrorField>
                        )
                      : null}
                  </>
                )}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label htmlFor="messageName" className="font-medium text-sm">
              {t('nameLabel')}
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
                    fieldState.error && tError(fieldState.error.message)
                  }
                />
              )}
            />
          </div>

          {type === 'single'
            ? (
            <div className="space-y-4">
              <SheetSubtitle>{t('messageType')}</SheetSubtitle>

              <Controller
                control={control}
                name="messageType"
                render={({ field, fieldState }) => (
                  <>
                    <div className="flex w-full justify-between items-center px-8">
                      {messageTypes.map(({ type, disabled }) => (
                        <Tooltip key={type} message={t(type)} side="bottom">
                          <button
                            type="button"
                            disabled={disabled}
                            className={cn(
                              'outline outline-1 outline-gray-400 bg-gray-base flex items-center justify-center p-6 hover:bg-gray-100 hover:outline-primary-600 rounded-lg transition-all',
                              field.value === type &&
                                'outline-primary-800 outline-2',
                              disabled && 'opacity-40 pointer-events-none'
                            )}
                            onClick={() => {
                              if (disabled) return

                              field.onChange(type)
                            }}
                          >
                            {icons[type]}
                          </button>
                        </Tooltip>
                      ))}
                    </div>
                    {fieldState.error && (
                      <ErrorField>
                        {tError(fieldState.error.message)}
                      </ErrorField>
                    )}
                  </>
                )}
              />
            </div>
              )
            : null}

          <div className="pt-8 flex w-full justify-center">
            <Button
              type="submit"
              size="large"
              variant="solid"
              colorScheme="primary"
              disabled={formState.isSubmitting}
            >
              {t('button')}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
