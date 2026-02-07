import type { GetLists2xxDataItem } from '@clickmax/crm-sdk'
import type {
  CreateMessageSchemaAnyOf,
  CreateMessageSchemaAnyOfContentsItem,
  MessageWithContentsSchema,
} from '@clickmax/hermes-sdk'
import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { DateTime } from 'luxon'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icon from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import EditorSelector, { type EditorType } from '@/components/molecules/editor-selector'
import useRouterHook from '@/hook/use-router'
import { hermesRepository } from '@/repository/hermes-repository'
import MessagesSchema from '@/schemas/messages'
import { useGetListsQuery } from '@/services/crm/use-crm-query'
import { useGetMessageIdMutation } from '@/services/hermes/use-hermes-mutation'
import { useListInstancesQuery } from '@/services/hermes/use-hermes-query'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import type { MessageItem } from '@/store/ducks/whatsApp-editor'
import { WhatsAppEditorStore, whatsAppEditorActions } from '@/store/ducks/whatsApp-editor'
import { openNoInstanceAvailableModal, openRegisterNumberModal } from '@/store/modals/open-modals'
import EditorList from '../editor-list'
import PreviewBox from '../preview-box'

interface SelectProps {
  id: string
  value: string
}

interface FormData {
  name: string
  scheduledDate?: string
  scheduledHour?: string
  scheduledMinute?: string
  isDraft: boolean
}

export default function Body() {
  const { t: translations } = useTranslation()
  const navigation = useNavigate()
  const { messageId, orgSlug } = useRouterHook()
  const params = { page: 1, perPage: 1000 }
  const list = useGetListsQuery(params)
  const instances = useListInstancesQuery()
  const message = useGetMessageIdMutation()
  const { createMessage, useSendMessage, upsertMessageContents, useListPrivateWhatsAppInstance } =
    hermesRepository
  const { mutateAsync, isPending } = useSendMessage()
  const { isLoading, refetch } = useListPrivateWhatsAppInstance({
    query: {
      queryKey: ['listPrivateWhatsAppInstance'],
      enabled: false,
    },
  })

  const t = translations('CreateWhatsApp.Body', { returnObjects: true })
  const tHeader = translations('CreateWhatsApp.Header', { returnObjects: true })
  const tDataMessage = translations('CreateWhatsApp.DataMessage', { returnObjects: true })
  const tContentMessage = translations('CreateWhatsApp.ContentMessage', { returnObjects: true })
  const tScheduleMessage = translations('CreateWhatsApp.RecipientMessage', { returnObjects: true })
  const tCommon = translations('common', { returnObjects: true })

  const [selectedList, setSelectedList] = useState<SelectProps[]>([])
  const [listError, setListError] = useState(false)
  const [selectedInstance, setSelectedInstance] = useState<SelectProps | null>(null)
  const [isSchedulingEnabled, setIsSchedulingEnabled] = useState(false)

  const {
    messageBodyPartsItem,
    // biome-ignore lint/correctness/noUnusedVariables: counter added due to bug in valtio's state, requiring an element that could update the page with changes to the text field
    counter,
  } = useSnapshot(WhatsAppEditorStore)

  const {
    handleSubmit,
    watch,
    formState: { errors },
    register,
    reset,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(MessagesSchema.whatsAppConfig),
    mode: 'all',
    defaultValues: {
      name: '',
      scheduledDate: undefined,
      scheduledHour: undefined,
      scheduledMinute: undefined,
      isDraft: false,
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
    if (message.data && instances.data) {
      reset({ name: message.data.name })

      const lists = list.data?.data || []
      const selected = lists
        .filter((item) => message.data.listIds.includes(item.id))
        .map((item) => ({ id: item.id, value: item.name }))
      setSelectedList(selected)

      const contents = message.data.contents.map((item) => ({
        content: item.content || null,
        fileExtension: item.fileExtension || null,
        fileName: item.fileName || undefined,
        format: item.format,
        order: item.order,
        delayTyping: item.delayTyping || 1,
        delayMessage: item.delayMessage,
      }))
      whatsAppEditorActions.createAllData(contents)

      const instance = instances.data?.find(
        (inst) => inst.id === message.data.whatsappInstanceAllocationId,
      )
      if (instance) {
        setSelectedInstance({ id: instance.id, value: instance.phoneNumber })
      }

      if (message.data.scheduledAt) {
        const [datePart, timePart] = message.data.scheduledAt.split('T')
        const [hour, minute] = timePart?.split(':').slice(0, 2) || []

        setValue('scheduledDate', datePart)
        setValue('scheduledHour', hour)
        setValue('scheduledMinute', minute)
        setIsSchedulingEnabled(true)
      }
    }
  }, [message.data, list.data, instances.data, reset, setValue])

  const onSubmit = handleSubmit(async (data) => {
    counter
    if (list.data?.data.length === 0) {
      setListError(true)
      appToast.error({
        title: tCommon.errors.errorTitle,
        description: t.Toast.descriptionError,
      })
      return
    }

    const newMessage = messageBodyPartsItem
      .filter((item) => item.format !== 'audio' || !!item.content)
      .map((item, index) => {
        const { fileInfo, fileName, ...rest } = item
        return {
          ...rest,
          order: index + 1,
          fileName: item.format === 'file' ? (fileName ?? '') : undefined,
          ...(item.format === 'text' && { content: item.content }),
        }
      }) as CreateMessageSchemaAnyOfContentsItem[]

    let scheduled: string | null = null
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

      scheduled = datetime.toUTC().toISO()
    }

    const createMessageSchema: CreateMessageSchemaAnyOf = {
      contents: newMessage,
      listIds: selectedList.map((item) => item.id),
      mode: 'individual',
      platform: 'whatsapp',
      name: data.name,
      service: 'broadcast',
      whatsappInstanceAllocationId: selectedInstance?.id,
      scheduledAt: scheduled || undefined,
    }
    try {
      let message: MessageWithContentsSchema | undefined = undefined

      if (messageId) {
        await upsertMessageContents(messageId, createMessageSchema)
      } else {
        message = await createMessage(createMessageSchema)
      }

      queryClient.invalidateQueries({ queryKey: ['get-list-message'] })

      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })

      if (data.isDraft) {
        navigation({ to: `/${orgSlug}/creator/messages/whatsapp` })
        return
      }

      if (message?.id || messageId) {
        await mutateAsync({
          messageId: message?.id || messageId,
          data: {
            extraLeadIds: [],
            extraListIds: [],
          },
        })
        navigation({ to: `/${orgSlug}/creator/messages/whatsapp` })
      }
    } catch (error: any) {
      appToast.error({
        title: tCommon.errors.errorTitle,
        description: error.message,
      })
    }
  })

  const fileOptions = [
    {
      type: 'text' as EditorType,
      icon: <Icon.Text width={18} height={18} />,
      translation: tContentMessage.text,
    },
    {
      type: 'image' as EditorType,
      icon: <Icon.Images width={18} height={18} />,
      translation: tContentMessage.image,
    },
    {
      type: 'video' as EditorType,
      icon: <Icon.Video width={18} height={18} />,
      translation: tContentMessage.video,
    },
    {
      type: 'audio' as EditorType,
      icon: <Icon.Audio width={18} height={18} />,
      translation: tContentMessage.audio,
    },
    {
      type: 'file' as EditorType,
      icon: <Icon.PaperClip width={18} height={18} />,
      translation: tContentMessage.file,
    },
  ]

  function checkLeadsInLists(selectedList: SelectProps[], listAll: GetLists2xxDataItem[]) {
    return selectedList.reduce((acc, item) => {
      const id = typeof item === 'object' ? item.id : item
      const foundItem = listAll.find((listItem) => listItem.id === id)
      return acc + (foundItem?.leadsCount || 0)
    }, 0)
  }

  async function getMessageId() {
    if (messageId) {
      await message.mutateAsync(messageId)
    }
  }

  async function handleInstanceAvailable() {
    const { data: whatsappInstances } = await refetch()
    if (!whatsappInstances?.length) return void openNoInstanceAvailableModal()

    openRegisterNumberModal({
      allocatedList: instances.data || [],
      onConnected: (data) => {
        setSelectedInstance({ id: data.id, value: data.phoneNumber })
        instances.refetch()
      },
    })
  }

  useEffect(() => {
    return () => {
      whatsAppEditorActions.reset()
    }
  }, [])

  useEffect(() => {
    getMessageId()
  }, [messageId])

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={tDataMessage.title} subtitle={tDataMessage.description}>
        <div className="flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {tDataMessage.name}
          </Label>
          <Input.Field
            {...register('name')}
            id="name"
            placeholder={tDataMessage.namePlaceholder}
            error={'name' in errors}
            disabled={!!messageId}
          />
        </div>

        <hr className="my-6" />

        <div className="flex w-full flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm">{tDataMessage.number}</Label>

          <Select.Root
            items={
              instances.data?.map((instance) => ({
                id: instance.id,
                value: instance.phoneNumber,
              })) || []
            }
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem) {
                setSelectedInstance(selectedItem as SelectProps)
              }
            }}
            selectedItem={selectedInstance}
          >
            <Select.Button
              className={cn(
                'items-center rounded-lg border border-gray-300 bg-white px-6 py-[11px]',
                {
                  'cursor-not-allowed hover:border-gray-400':
                    (messageId && selectedInstance) || instances.data?.length === 0,
                },
                'placeholder: text-[#989EA4]',
              )}
              placeholder={
                instances.data?.length === 0
                  ? tDataMessage.withoutNumber
                  : tDataMessage.numberPlaceholder
              }
              hasError={listError}
            >
              {({ selectedItem, items, isOpen, placeholder }) => (
                <>
                  <div className="flex w-full items-center gap-2 truncate">
                    <p className="cm-select-text-button">
                      {selectedItem ? selectedItem.value : placeholder}
                    </p>
                  </div>
                  {isOpen && items.length > 0 ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                </>
              )}
            </Select.Button>
            <Select.List
              className={cn(
                'max-h-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                { hidden: instances.data?.length === 0 },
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
          </Select.Root>
        </div>

        <div className="my-4 flex flex-row gap-4">
          <Button
            isLoading={isLoading}
            type="button"
            variant="ghost"
            className="btn-outlined border-none bg-white shadow-box-shadow"
            onClick={() => handleInstanceAvailable()}
            disabled={!!messageId && !!selectedInstance}
          >
            {tDataMessage.add}
          </Button>
        </div>
      </SectionBox.Assembled>

      <div className="cm-box shadow-box-shadow">
        <div className="flex w-full pb-10">
          <p className="cm-box-title text-black-base">{tContentMessage.title}</p>
        </div>

        <div className="flex w-full flex-row justify-between gap-4">
          <div className="flex w-[30%] flex-col">
            <div className="flex w-full items-center">
              <EditorList
                items={messageBodyPartsItem as MessageItem[]}
                onChangeList={whatsAppEditorActions.reorder}
              />
            </div>

            <div
              className={cn('flex w-full items-center', {
                'pt-6': (messageBodyPartsItem as MessageItem[]).length > 0,
              })}
            >
              <div className="grid w-full grid-cols-2 gap-2 pr-6">
                {fileOptions.map((item, index) => (
                  <div
                    key={item.type}
                    className={cn({ 'col-span-2': index === fileOptions.length - 1 })}
                  >
                    <EditorSelector
                      key={item.type}
                      icon={item.icon}
                      type={item.type}
                      label={item.translation}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex w-[70%] flex-row">
            <PreviewBox />
          </div>
        </div>
      </div>

      <SectionBox.Assembled
        title={tScheduleMessage.title}
        subtitle={tScheduleMessage.description}
        rootClassName="relative"
      >
        <div className="flex w-full flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm">
            {tScheduleMessage.listLabel}
          </Label>

          <Select.Root
            items={list.data?.data.map((list) => ({ id: list.id, value: list.name })) || []}
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem && !selectedList?.some((item) => item.id === selectedItem.id)) {
                setSelectedList((prevState) => [...prevState, selectedItem as SelectProps])
              }
            }}
          >
            <div className="menu-scroll relative w-full">
              <Select.Button
                className={cn(
                  'items-center rounded-lg border border-gray-300 bg-white px-6 py-[11px]',
                  {
                    'cursor-not-allowed hover:border-gray-400':
                      list.data?.data.length === 0 || !!messageId,
                  },
                  'placeholder: text-[#989EA4]',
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
                    {isOpen && items.length > 0 ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                  </>
                )}
              </Select.Button>
              <Select.List
                className={cn(
                  'absolute mt-[8px] max-h-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                  { hidden: list.data?.data.length === 0 || !!messageId },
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
                    <Icon.ClosePill
                      className="cursor-pointer"
                      width={16}
                      height={16}
                      onClick={() =>
                        !messageId &&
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
                  <Icons.Leads width={24} height={24} />
                  <p className="-tracking-[0.07px] font-semibold text-[#000] text-lg leading-[120%]">
                    {tScheduleMessage.fullContacts}
                  </p>
                </div>
                <p className="-tracking-[0.44px] font-semibold text-[22px] text-cyan-400 leading-[120%]">
                  {checkLeadsInLists(selectedList!, list.data?.data!)}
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
                disabled={!!messageId}
              />
            </div>
            {isSchedulingEnabled && (
              <div className="flex items-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2">
                <Icons.Alert className="fill-yellow-600" width={16} height={16} />
                <span className="font-medium text-sm text-yellow-800">
                  {tScheduleMessage.timezoneWarning}
                </span>
              </div>
            )}
            {isSchedulingEnabled && (
              <div className="flex gap-4">
                {/* Campos hidden para registrar os valores do formulário */}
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
                    disabled={!!messageId}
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
                        { 'cursor-not-allowed hover:border-gray-400': !!messageId },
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
                          {isOpen && items.length > 0 ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                        </>
                      )}
                    </Select.Button>
                    <Select.List
                      className={cn(
                        'mt-[8px] max-w-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                        { hidden: !!messageId },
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
                        { 'cursor-not-allowed hover:border-gray-400': !!messageId },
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
                          {isOpen && items.length > 0 ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                        </>
                      )}
                    </Select.Button>
                    <Select.List
                      className={cn(
                        'mt-[8px] max-w-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                        { hidden: !!messageId },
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
        <Link to={`/${orgSlug}/creator/messages/whatsapp`}>
          <Button type="button" variant="outlined" size="large" className="min-w-[289px]">
            {t.cancel}
          </Button>
        </Link>

        <div className="flex flex-row gap-4">
          <Button
            size="large"
            variant="outlined"
            className="min-w-[166px] border-gray-300 hover:shadow-hover-input"
            onClick={() => {
              setValue('isDraft', true)
            }}
          >
            {tHeader.draft}
          </Button>
          <Button
            type="submit"
            variant="solid"
            size="large"
            className="min-w-[289px]"
            disabled={watch('name') === undefined || watch('name') === ''}
            onClick={() => {
              setValue('isDraft', false)
            }}
            isLoading={isPending}
          >
            {tHeader.done}
          </Button>
        </div>
      </div>
    </form>
  )
}
