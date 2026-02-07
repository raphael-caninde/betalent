'use client'

import { useTranslations } from 'next-intl'
import { Icons, Label, SectionBox, Select, Button, Input } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { Icons as Icon } from '@/components/atoms'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { CreateListDrawer, EditorSelector } from '@/components/molecules'
import EditorList from '../EditorList'
import { whatsAppEditorActions, whatsAppEditorStore } from '@/store/ducks/whatsAppEditor'
import PreviewBox from '../PreviewBox'
import { cn } from '@/utils/classnames'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { checkLeadsInLists } from '@/utils/checkLeadsInLists'
// import { modalActions } from '@/store/ducks/modal'
// import { Drawers } from '@/constants'
import { zodResolver } from '@hookform/resolvers/zod'
import { MessagesSchema } from '@/schemas'

export default function Body () {
  const t = useTranslations('CreateWhatsApp.Body')
  const tHeader = useTranslations('CreateWhatsApp.Header')
  const tDataMessage = useTranslations('CreateWhatsApp.DataMessage')
  const tContentMessage = useTranslations('CreateWhatsApp.ContentMessage')
  const router = useRouter()
  const { projectSlug } = useParams()

  const [isDraftMode, setIsDraftMode] = useState(false)

  const {
    lists: { listAll, createMessage }
  } = useSnapshot(globalStore)

  const getInitialList = () => createMessage.listId
    ? [{ id: createMessage.listId, value: createMessage.listName }]
    : []

  const [selectedList, setSelectedList] = useState(getInitialList)
  const [listError, setListError] = useState(false)
  const {
    // eslint-disable-next-line no-unused-vars -- counter added due to bug in valtio's state, requiring an element that could update the page with changes to the text field
    messageBodyPartsItem, counter
  } = useSnapshot(whatsAppEditorStore)

  const params = { page: 1, perPage: 1000 }

  useEffect(() => {
    globalActions.lists.listAll(params)
    whatsAppMessageActions.setDraft()
    globalActions.whatsAppEditor.reset()
    return () => globalActions.lists.setCreateMessage('', '')
  }, [])

  const {
    handleSubmit,
    watch,
    formState: { errors },
    register
  } = useForm({
    resolver: zodResolver(MessagesSchema.whatsAppConfig),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    if (selectedList.length === 0) {
      setListError(true)
      globalActions.toast.open({ type: 'error', description: t('Toast.descriptionError') })
      return
    }

    const newMessage = messageBodyPartsItem
      .filter(item => item.format !== 'audio' || !!item.content)
      .map((item, index) => {
        const { fileInfo, fileName, ...rest } = item

        return {
          ...rest,
          order: index + 1,
          fileName: item.format === 'file' ? fileName ?? '' : undefined,
          ...(item.format === 'text' && { content: item.content.replace(/<\/?[^>]+(>|$)/g, '') })
        }
      })

    const createMessageSchema = {
      contents: newMessage,
      listIds: selectedList.map(item => item.id),
      mode: 'individual',
      platform: 'whatsapp',
      name: data.name,
      service: 'broadcast',
    }

    const { isSuccess, response } = await globalActions.whatsAppMessage.create(createMessageSchema)

    if (isSuccess && response) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(isDraftMode ? `/projects/${projectSlug}/automations/messages` : `/projects/${projectSlug}/automations/messages/whatsapp/${response.id}/sending`)

      return
    }
    globalActions.toast.open({ type: 'error' })
  })

  const fileOptions = [
    { type: 'text', icon: <Icon.Text width={18} height={18} />, },
    { type: 'image', icon: <Icon.Images width={18} height={18} /> },
    { type: 'video', icon: <Icon.Video width={18} height={18} /> },
    { type: 'audio', icon: <Icon.Audio width={18} height={18} /> },
    { type: 'file', icon: <Icon.PaperClip width={18} height={18} /> },
    { type: 'delay', icon: <Icon.Timer width={18} height={18} /> },
  ]

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
      <SectionBox.Assembled title={tDataMessage('title')} subtitle={tDataMessage('description')} rootClassName='min-h-[256px]'>
        <div className='flex flex-col gap-4 mb-10'>
          <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{tDataMessage('name')}</Label>
          <Input.Field
            {...register('name')}
            id='name'
            placeholder={tDataMessage('namePlaceholder')}
            error={'name' in errors}
          />
        </div>

        {/* <div className='flex flex-col gap-4 items-start'>
          <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{tDataMessage('number')}</Label>

          <button
            onClick={() => {
              modalActions.open({ id: Drawers.CREATE_LISTS })
            }}
            type='button'
            className='flex flex-col cursor-pointer border border-gray-300 rounded-3xl py-[11px] px-6 items-center'
          >
            {tDataMessage('add')}
          </button>

          <button
            onClick={() => {
              modalActions.open({ id: Drawers.CREATE_LISTS })
            }}
            type='button'
            className='flex items-center justify-center min-w-[140px] text-[13px] font-semibold text-[#1D0092] bg-white mt-6'
          >
            {tDataMessage('connect')}
          </button>
        </div> */}
      </SectionBox.Assembled>

      <div className='cm-box'>
        <div className='flex w-full pb-10'>
          <p className='cm-box-title text-black-base'>{tContentMessage('title')}</p>
        </div>

        <div className='flex flex-row w-full justify-between'>
          <div className='flex flex-col w-[60%]'>
            <div className='flex w-full items-center'>
              <EditorList items={messageBodyPartsItem} onChangeList={whatsAppEditorActions.reorder} />
            </div>

            <div className='flex w-full items-center'>
              <div className='grid grid-cols-3 w-full gap-2'>
                {fileOptions.map(item => (
                  <EditorSelector
                    key={item.label}
                    icon={item.icon}
                    type={item.type}
                    label={t(`${item.type}`)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className='w-[35%]'>
            <PreviewBox />
          </div>
        </div>
      </div>

      <SectionBox.Assembled title={t('title1')} subtitle={t('description1')} rootClassName='relative min-h-[290px]'>
        <div className='w-full flex flex-col gap-4'>
          <Label className='font-medium text-sm -tracking-[0.07px]'>{t('listLabel')}</Label>
        </div>

        <Select.Root
          initialSelectedItem={getInitialList()[0]}
          items={listAll?.data?.map(list => ({ id: list.id, value: list.name }))}
          onSelectedItemChange={({ selectedItem }) => {
            setListError(false)
            if (!selectedList.some(item => item.id === selectedItem.id)) {
              setSelectedList(prevState => ([
                ...prevState,
                selectedItem
              ]))
            }
          }}
        >
          <Select.Button
            className={cn('bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center', listAll?.data?.length === 0 && 'cursor-not-allowed hover:border-gray-400')}
            placeholder={tDataMessage('numberPlaceholder')}
            hasError={listError}
          >
            {({ selectedItem, items, isOpen, placeholder }) => (
              <>
                <div className='flex w-full items-center gap-2 truncate'>
                  <p className='cm-select-text-button'>
                    {selectedItem ? selectedItem.value : placeholder}
                  </p>
                </div>
                {(isOpen && items.length > 0) ? <Icons.UpArrow /> : <Icons.ArrowDown />}
              </>
            )}
          </Select.Button>
          <Select.List className={cn('absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all', listAll?.data?.length === 0 && 'hidden')}>
            {({ highlightedIndex, getItemProps, items }) =>
              items.map((item, index) => {
                return (
                  <li
                    className='cm-select-item truncate px-4 py-6'
                    value={item.value}
                    key={item.id}
                    data-state={
                      highlightedIndex === index ? 'selected' : 'unselected'
                    }
                    {...getItemProps({
                      item: { id: item.id, value: item.value },
                      index,
                    })}
                  >
                    {item.value}
                  </li>
                )
              })
            }
          </Select.List>
        </Select.Root>

        {selectedList.length > 0 &&
          <div className='w-full flex flex-col'>
            <div className='flex w-full flex-wrap gap-[10px] pt-4 max-w-[556px]'>
              {selectedList.map(itemList => (
                <div key={itemList.id} className='flex items-center justify-center gap-1 bg-gray-100 text-[10px] uppercase px-2 py-1 text-black-base rounded'>
                  <span className='flex w-max text-black-base font-bold truncate text-ellipsis break-all max-w-[141px]'>{itemList.value}</span>
                  <Icon.ClosePill className='cursor-pointer' width={16} height={16} onClick={() => setSelectedList(prevList => prevList.filter(item => item.id !== itemList.id))} />
                </div>
              ))}
            </div>
            <div className='flex justify-between gap-x-4 px-6 py-5 mt-8 max-w-[556px]'>
              <div className='flex items-center gap-x-2'>
                <Icons.Leads width={24} height={24} />
                <p className='text-[#000] text-sm font-medium leading-[120%] -tracking-[0.07px]'>{t('fullContacts')}</p>
              </div>
              <p className='text-primary-700 text-[22px] font-semibold leading-[120%] -tracking-[0.44px]'>{checkLeadsInLists(selectedList, listAll?.data)}</p>
            </div>
          </div>
        }
      </SectionBox.Assembled>

      <div className='flex w-full mt-8 border-none justify-end gap-2'>
        <Button
          asChild
          size='large'
          className="min-w-[166px] bg-transparent ring-0 text-primary-800"
        >
          <Link href={`/projects/${projectSlug}/automations/messages`}>
            {t('cancel')}
          </Link>
        </Button>

        <Button
          type='button'
          variant='outlined'
          size='large'
          className="min-w-[289px]"
          onClick={() => {
            setIsDraftMode(true)
            onSubmit()
          }}
        >
          {tHeader('draft')}
        </Button>

        <Button
          type='submit'
          variant='solid'
          size='large'
          className="min-w-[289px]"
          disabled={(watch('name') === undefined || watch('name') === '')}
          onClick={() => {
            setIsDraftMode(false)
          }}
        >
          {tHeader('done')}
        </Button>
      </div>
      <CreateListDrawer />
    </form>

  )
}
