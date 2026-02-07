import type { GetLists2xxDataItem } from '@clickmax/crm-sdk'
import type {
  CreateMessageSchemaAnyOfOnenine,
  MessageWithContentsSchema,
} from '@clickmax/hermes-sdk'
import { Button, Icons as IconsUi, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { DateTime } from 'luxon'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import EditorEmail from '@/components/molecules/editor-email'
import useRouterHook from '@/hook/use-router'
import { hermesRepository } from '@/repository/hermes-repository'
import { useGetListsQuery } from '@/services/crm/use-crm-query'
import { useGetMessageIdMutation } from '@/services/hermes/use-hermes-mutation'
import { useListDomainsQuery } from '@/services/hermes/use-hermes-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openCreateListModal, openPreviewEmailModal } from '@/store/modals/open-modals'

interface SelectProps {
  id: string
  value: string
}

const resolver = {
  emailSchema: z.object({
    name: z.string().min(1, 'nameRequired').max(255, 'nameTooLong'),
    postmarkId: z.string().optional(),
    emailSubject: z.string().min(1, 'subjectRequired').max(255, 'subjectTooLong'),
    emailHeader: z.string().max(255).optional(),
    scheduledDate: z.string().optional(),
    scheduledHour: z.string().optional(),
    scheduledMinute: z.string().optional(),
    isDraft: z.boolean(),
    isPreview: z.boolean(),
  }),
}

type EmailFormData = z.infer<typeof resolver.emailSchema>

export default function Editor() {
  const navigation = useNavigate()
  const { orgSlug, messageId } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail', { returnObjects: true })
  const tScheduleMessage = translations('CreateEmail.Body.RecipientMessage', {
    returnObjects: true,
  })
  const tCommon = translations('common', { returnObjects: true })

  const [selectedSignature, setSelectedSignature] = useState<SelectProps | null>(null)
  const [selectedList, setSelectedList] = useState<SelectProps[]>([])
  const [isSchedulingEnabled, setIsSchedulingEnabled] = useState(false)
  const [listError, setListError] = useState(false)
  const [isEditable, setIsEditable] = useState<boolean>(true)
  const [content, setContent] = useState<string | undefined>(undefined)

  const message = useGetMessageIdMutation()
  const domains = useListDomainsQuery({ confirmed: true })
  const lists = useGetListsQuery({ page: 1, perPage: 1000 })
  const { useCreateMessage, useSendMessage, editMessageWithContents } = hermesRepository
  const { mutateAsync: createMessage, isPending: isCreatingMessage } = useCreateMessage()
  const { mutateAsync: sendMessage, isPending: isSendingMessage } = useSendMessage()

  const {
    handleSubmit,
    watch,
    formState: { errors },
    register,
    setValue,
    reset,
  } = useForm<EmailFormData>({
    resolver: zodResolver(resolver.emailSchema),
    mode: 'all',
    defaultValues: {
      name: '',
      postmarkId: undefined,
      emailSubject: '',
      emailHeader: '',
      scheduledDate: undefined,
      scheduledHour: undefined,
      scheduledMinute: undefined,
    },
  })

  const scheduledHour = watch('scheduledHour')
  const scheduledMinute = watch('scheduledMinute')

  const hourOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0')
    return { id: hour, value: hour }
  })

  const minuteOptions = Array.from({ length: 60 }, (_, i) => {
    const minute = i.toString().padStart(2, '0')
    return { id: minute, value: minute }
  })

  useEffect(() => {
    if (messageId && message.data && domains.data) {
      reset({
        name: message.data.name,
        emailSubject: message.data.emailSubject || '',
        emailHeader: (message.data as any).emailHeader || '',
        postmarkId: message.data.emailSenderSignatureId || '',
      })

      const listsData = lists.data?.data || []
      const selected = listsData
        .filter((item) => message.data.listIds.includes(item.id))
        .map((item) => ({ id: item.id, value: item.name }))
      setSelectedList(selected)

      if (message.data.contents) {
        let html = message.data.contents[0]!.content
        const preHeaderRegex =
          /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i
        const match = html.match(preHeaderRegex)
        if (match) {
          setValue('emailHeader', match[2])
          html = html.replace(preHeaderRegex, '')
        }
        setContent(html)
      }

      const domain = domains.data?.data.find(
        (item) => item.id === message.data.emailSenderSignatureId,
      )
      if (domain) {
        setSelectedSignature({ id: domain.id, value: domain.name })
      }

      if (message.data.scheduledAt) {
        const [datePart, timePart] = message.data.scheduledAt.split('T')
        const [hour, minute] = timePart?.split(':').slice(0, 2) || []

        setValue('scheduledDate', datePart)
        setValue('scheduledHour', hour)
        setValue('scheduledMinute', minute)
        setIsSchedulingEnabled(true)
      }

      setIsEditable(message.data.lastSentAt?.length === 0)
    }
  }, [message.data, lists.data, reset, setValue, messageId, domains.data])

  useEffect(() => {
    if (messageId) {
      message.mutateAsync(messageId)
    }
  }, [messageId])

  const handleUpdateContentState = (content: string) => {
    setContent(content)
  }

  function checkLeadsInLists(selectedList: SelectProps[], listAll: GetLists2xxDataItem[]) {
    return selectedList.reduce((acc, item) => {
      const id = typeof item === 'object' ? item.id : item
      const foundItem = listAll.find((listItem) => listItem.id === id)
      return acc + (foundItem?.leadsCount || 0)
    }, 0)
  }

  const onSubmit = handleSubmit(async (data: EmailFormData) => {
    if (selectedList.length === 0) {
      setListError(true)
      appToast.error({
        title: tCommon.errors.errorTitle,
        description: t.Body.Toast.descriptionErrorLists,
      })
      return
    }

    let scheduledAt: string | null = null
    if (isSchedulingEnabled && data.scheduledDate && data.scheduledHour && data.scheduledMinute) {
      const datetime = DateTime.fromObject(
        {
          year: Number(data.scheduledDate.split('-')[0]),
          month: Number(data.scheduledDate.split('-')[1]),
          day: Number(data.scheduledDate.split('-')[2]),
          hour: Number(data.scheduledHour),
          minute: Number(data.scheduledMinute),
        },
        { zone: 'America/Sao_Paulo' },
      )

      scheduledAt = datetime.toUTC().toISO()
    }

    const createMessageSchema: CreateMessageSchemaAnyOfOnenine = {
      contents: [
        {
          content: `${data.emailHeader ? `<div style="display:none !important; visibility:hidden; mso-hide:all; font-size:1px; color:#ffffff; line-height:1px; max-height:0px; max-width:0px; opacity:0; overflow:hidden;">${data.emailHeader}</div>` : ''}${content?.replaceAll(/data-href="([^"]*)"/g, 'data-href="$1" href="$1"') || ''}`,
          format: 'html',
        },
      ],
      mode: 'individual',
      listIds: selectedList.map((item) => item.id),
      emailSubject: data.emailSubject,
      platform: 'email',
      name: data.name,
      service: 'broadcast',
      emailSenderSignatureId: data.postmarkId,
      emailStreamType: 'broadcasts',
      scheduledAt: scheduledAt || undefined,
    }

    try {
      let message: MessageWithContentsSchema | undefined = undefined

      if (messageId) {
        const { contents, ...message } = createMessageSchema

        await editMessageWithContents(messageId, {
          message: message,
          contents: {
            contents: contents,
            platform: 'email',
          },
        })
      } else {
        message = await createMessage({ data: createMessageSchema })
      }

      appToast.success({
        title: t.Body.Toast.title,
        description: t.Body.Toast.description,
      })

      if (data.isDraft) {
        navigation({ to: `/${orgSlug}/creator/messages/email` })
        return
      }

      if (message?.id || messageId) {
        if (data.isPreview) {
          openPreviewEmailModal(message?.id || messageId, watch('postmarkId') || '', content || '')
          return
        }

        await sendMessage({
          messageId: message?.id || messageId,
          data: {
            extraLeadIds: [],
            extraListIds: [],
          },
        })
        navigation({ to: `/${orgSlug}/creator/messages/email` })
      }
    } catch (error: any) {
      appToast.error({
        title: tCommon.errors.errorTitle,
        description: error.message,
      })
    }
  })

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={t.Body.MessageData.title} subtitle={t.Body.MessageData.subtitle}>
        <div className="mt-4 mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.Body.MessageData.name}
          </Label>
          <Input.Field
            {...register('name')}
            id="name"
            placeholder={t.Body.MessageData.namePlaceholder}
            error={'name' in errors}
            className="rounded-lg border border-gray-300 shadow-none"
            disabled={!isEditable}
          />
        </div>

        <div className="mb-10 flex w-full flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.Body.MessageData.send}
          </Label>

          <Select.Root
            items={domains.data?.data.map((item) => ({ id: item.id, value: item.name })) || []}
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem) {
                setValue('postmarkId', selectedItem.id as string)
                setSelectedSignature({ id: selectedItem.id.toString(), value: selectedItem.value })
              }
            }}
            selectedItem={selectedSignature}
          >
            <div className="relative w-full">
              <Select.Button
                className={cn(
                  'w-full items-center rounded-lg border border-gray-300 bg-white py-4 placeholder:bg-gray-300 hover:border-gray-300',
                  {
                    'cursor-not-allowed hover:border-gray-400':
                      (!isEditable && selectedSignature) || domains.data?.data.length === 0,
                  },
                )}
                placeholder={
                  domains.data?.data.length === 0
                    ? t.Body.MessageData.noSendPlaceholder
                    : t.Body.MessageData.sendPlaceholder
                }
                hasError={'postmarkId' in errors}
              >
                {({ selectedItem, items, isOpen, placeholder }) => (
                  <>
                    <div className="flex w-full items-center gap-2 truncate">
                      <p className="cm-select-text-button">
                        {selectedItem ? selectedItem.value : placeholder}
                      </p>
                    </div>
                    {isOpen && items.length > 0 ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
                  </>
                )}
              </Select.Button>
              <Select.List
                className={cn(
                  'absolute mt-[8px] max-h-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                  { hidden: domains.data?.data.length === 0 || (!isEditable && selectedSignature) },
                )}
              >
                {({ highlightedIndex, getItemProps, items }) =>
                  items.map((item, index) => (
                    <li
                      className="cm-select-item truncate px-4 py-6"
                      value={item.value}
                      key={item.id}
                      data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                      {...getItemProps({
                        item: { id: item.id, value: item.value },
                        index,
                      })}
                    >
                      {item.value}
                    </li>
                  ))
                }
              </Select.List>
            </div>
          </Select.Root>

          <p className="mt-4 font-bold text-gray-600 text-xs">
            {t.Body.MessageData.domainLink}
            <Link to={`/${orgSlug}/creator/domains`} className="font-semibold text-blue-500">
              {t.Body.MessageData.domainLinkButton}
            </Link>
          </p>
        </div>

        <div className="mt-4 mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.Body.MessageData.subject}
          </Label>
          <Input.Field
            {...register('emailSubject')}
            id="emailSubject"
            placeholder={t.Body.MessageData.subjectPlaceholder}
            error={'emailSubject' in errors}
            className="rounded-lg border border-gray-300 shadow-none"
            disabled={!isEditable}
          />
        </div>

        <div className="mt-4 mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.Body.MessageData.emailHeader}
          </Label>
          <Input.Field
            {...register('emailHeader')}
            id="emailHeader"
            placeholder={t.Body.MessageData.emailHeaderPlaceholder}
            error={'emailHeader' in errors}
            className="rounded-lg border border-gray-300 shadow-none"
            disabled={!isEditable}
          />
        </div>
      </SectionBox.Assembled>

      <div className="w-full flex-row justify-center rounded-2xl bg-white p-6 shadow-box-shadow">
        <p className="pb-6 font-semibold text-[22px] text-black-base">
          {t.Body.MessageContent.title}
        </p>
        {messageId && content !== undefined && (
          <EditorEmail
            updateContentState={handleUpdateContentState}
            initialContent={content}
            isShowActions={isEditable}
          />
        )}
        {!messageId && (
          <EditorEmail updateContentState={handleUpdateContentState} initialContent={undefined} />
        )}
      </div>

      <SectionBox.Assembled title={tScheduleMessage.title} subtitle={tScheduleMessage.description}>
        <div className="flex flex-col gap-4">
          <Label className="font-medium">{tScheduleMessage.listLabel}</Label>
          <div className="flex w-full items-center gap-x-2">
            <Select.Root
              items={lists.data?.data.map((list) => ({ id: list.id, value: list.name })) || []}
              onSelectedItemChange={({ selectedItem }) => {
                if (selectedItem && !selectedList?.some((item) => item.id === selectedItem.id)) {
                  setSelectedList((prevState) => [...prevState, selectedItem as SelectProps])
                }
              }}
            >
              <div className="relative w-full">
                <Select.Button
                  className={cn(
                    'items-center rounded-lg border border-gray-300 bg-white px-6 py-[11px] placeholder:bg-gray-300 hover:border-gray-300',
                    (lists.data?.data.length === 0 || !isEditable) &&
                      'cursor-not-allowed hover:border-gray-400',
                  )}
                  placeholder={tScheduleMessage.listPlaceholder}
                  hasError={listError}
                >
                  {({ selectedItem, items, isOpen, placeholder }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {isOpen && items.length > 0 ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List
                  className={cn(
                    'absolute mt-[8px] max-h-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                    (lists.data?.data.length === 0 || !isEditable) && 'hidden',
                  )}
                >
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item truncate px-4 py-6"
                        value={item.value}
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({
                          item: { id: item.id, value: item.value },
                          index,
                        })}
                      >
                        {item.value}
                      </li>
                    ))
                  }
                </Select.List>
              </div>
            </Select.Root>
            <Button
              type="button"
              variant="ghost"
              className="btn-outlined border-none bg-white px-8 shadow-box-shadow"
              onClick={() => openCreateListModal(false)}
              disabled={!isEditable}
            >
              {tScheduleMessage.createNewList}
            </Button>
          </div>
        </div>

        <div className="flex w-full flex-col">
          {(selectedList || [])?.length > 0 && (
            <>
              <div className="flex w-full max-w-[556px] flex-wrap gap-[10px] pt-4">
                {selectedList!.map((itemList) => (
                  <div
                    key={itemList.id}
                    className="flex items-center justify-center gap-1 rounded-xl bg-gray-100 px-2 py-1 text-[10px] text-black-base uppercase"
                  >
                    <span className="flex w-max max-w-[141px] truncate text-ellipsis break-all font-bold text-black-base">
                      {itemList.value}
                    </span>
                    <Icons.ClosePill
                      className={isEditable ? 'cursor-pointer' : ''}
                      width={16}
                      height={16}
                      onClick={() =>
                        isEditable &&
                        setSelectedList((prevList) =>
                          prevList?.filter((item) => item.id !== itemList.id),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="mt-8 flex justify-between gap-x-4 rounded-lg bg-gray-100 px-6 py-5">
                <div className="flex items-center gap-x-2">
                  <IconsUi.Leads width={24} height={24} />
                  <p className="-tracking-[0.07px] font-semibold text-[#000] text-lg leading-[120%]">
                    {tScheduleMessage.fullContacts}
                  </p>
                </div>
                <p className="-tracking-[0.44px] font-semibold text-[22px] text-cyan-400 leading-[120%]">
                  {checkLeadsInLists(selectedList!, lists.data?.data!)}
                </p>
              </div>
            </>
          )}

          <div className="mt-8 flex flex-col gap-4 rounded-xl border border-gray-300 p-4">
            <div className="flex items-center justify-between">
              <Label className="-tracking-[0.07px] font-semibold text-lg">
                {tScheduleMessage?.schedule}
              </Label>
              <Switch
                enabled={isSchedulingEnabled}
                onChange={(checked) => setIsSchedulingEnabled(checked)}
                disabled={!isEditable}
              />
            </div>
            {isSchedulingEnabled && (
              <div className="flex items-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2">
                <IconsUi.Alert className="fill-yellow-600" width={16} height={16} />
                <span className="font-medium text-sm text-yellow-800">
                  {tScheduleMessage.timezoneWarning}
                </span>
              </div>
            )}
            {isSchedulingEnabled && (
              <div className="flex gap-4">
                <input type="hidden" {...register('scheduledHour')} />
                <input type="hidden" {...register('scheduledMinute')} />

                <div className="flex flex-col gap-2">
                  <Label className="-tracking-[0.07px] font-semibold text-sm">
                    {tScheduleMessage?.date}
                  </Label>
                  <Input.Field
                    type="date"
                    {...register('scheduledDate')}
                    min={new Date('2000-01-01').toISOString().split('T')[0]}
                    className="min-h-0 w-[200px] rounded-md shadow-hover-input"
                    disabled={!isEditable}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="-tracking-[0.07px] font-semibold text-sm">
                    {tScheduleMessage.hour}
                  </Label>
                  <Select.Root
                    items={hourOptions}
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setValue('scheduledHour', selectedItem.value)
                      }
                    }}
                    selectedItem={
                      scheduledHour ? { id: scheduledHour, value: scheduledHour } : undefined
                    }
                  >
                    <Select.Button
                      className={cn(
                        'w-[100px] items-center rounded-lg border-none px-6 py-[11px] shadow-hover-input',
                        !isEditable && 'cursor-not-allowed hover:border-gray-400',
                      )}
                      placeholder={tScheduleMessage?.hour}
                    >
                      {({ selectedItem, items, isOpen, placeholder }) => (
                        <>
                          <div className="flex w-full items-center gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedItem ? selectedItem.value : placeholder}
                            </p>
                          </div>
                          {isOpen && items.length > 0 ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
                        </>
                      )}
                    </Select.Button>
                    <Select.List
                      className={cn(
                        'mt-[8px] max-w-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                        !isEditable && 'hidden',
                      )}
                    >
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => (
                          <li
                            className="cm-select-item px-4 py-6"
                            value={item.value}
                            key={item.id}
                            data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                            {...getItemProps({
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            {item.value}
                          </li>
                        ))
                      }
                    </Select.List>
                  </Select.Root>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="-tracking-[0.07px] font-semibold text-sm">
                    {tScheduleMessage.minutes}
                  </Label>
                  <Select.Root
                    items={minuteOptions}
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setValue('scheduledMinute', selectedItem.value)
                      }
                    }}
                    selectedItem={
                      scheduledMinute ? { id: scheduledMinute, value: scheduledMinute } : undefined
                    }
                  >
                    <Select.Button
                      className={cn(
                        'w-[100px] items-center rounded-lg border-none px-6 py-[11px] shadow-hover-input',
                        !isEditable && 'cursor-not-allowed hover:border-gray-400',
                      )}
                      placeholder={tScheduleMessage.minutes}
                    >
                      {({ selectedItem, items, isOpen, placeholder }) => (
                        <>
                          <div className="flex w-full items-center gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedItem ? selectedItem.value : placeholder}
                            </p>
                          </div>
                          {isOpen && items.length > 0 ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
                        </>
                      )}
                    </Select.Button>
                    <Select.List
                      className={cn(
                        'mt-[8px] max-w-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                        !isEditable && 'hidden',
                      )}
                    >
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => (
                          <li
                            className="cm-select-item px-4 py-6"
                            value={item.value}
                            key={item.id}
                            data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                            {...getItemProps({
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            {item.value}
                          </li>
                        ))
                      }
                    </Select.List>
                  </Select.Root>
                </div>
              </div>
            )}
          </div>
        </div>
      </SectionBox.Assembled>

      <div className="mt-8 flex w-full flex-row justify-between">
        <Button
          asChild
          size="large"
          variant="outlined"
          className="min-w-[166px] border-gray-300 hover:shadow-hover-input"
        >
          <Link to={`/${orgSlug}/creator/messages/email`}>{t.Body.cancel}</Link>
        </Button>

        <div className="flex flex-row gap-4">
          {isEditable && (
            <Button
              size="large"
              variant="outlined"
              className="min-w-[166px] border-gray-300 hover:shadow-hover-input"
              onClick={() => {
                setValue('isDraft', true)
                setValue('isPreview', false)
              }}
              isLoading={isCreatingMessage}
            >
              {t.Body.draft}
            </Button>
          )}

          <Button
            type="submit"
            size="large"
            variant="outlined"
            className="min-w-[166px] border-gray-300 hover:shadow-hover-input"
            disabled={!watch('name') || !watch('emailSubject')}
            onClick={() => {
              setValue('isPreview', true)
              setValue('isDraft', false)
            }}
            isLoading={isCreatingMessage}
          >
            {t.Body.preview}
          </Button>

          <Button
            type="submit"
            variant="solid"
            size="large"
            className="min-w-[241px] hover:shadow-hover-input"
            disabled={!watch('name') || !watch('emailSubject')}
            onClick={() => {
              setValue('isDraft', false)
              setValue('isPreview', false)
            }}
            isLoading={isCreatingMessage || isSendingMessage}
          >
            {t.Body.done}
          </Button>
        </div>
      </div>
    </form>
  )
}
