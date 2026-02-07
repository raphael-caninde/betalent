'use client'

import { useTranslations } from 'next-intl'
import { Label, SectionBox, Button, Box, Icons, Input } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { Icons as Icon } from '@/components/atoms'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { EditorSelector } from '@/components/molecules'
import EditorList from '../EditorList'
import { whatsAppEditorActions, whatsAppEditorStore } from '@/store/ducks/whatsAppEditor'
import PreviewBox from '../PreviewBox'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { checkLeadsInLists } from '@/utils/checkLeadsInLists'

export default function Body () {
  const tContentMessage = useTranslations('CreateWhatsApp.ContentMessage')
  const t = useTranslations('CreateWhatsApp.Body')
  const tDataMessage = useTranslations('CreateWhatsApp.DataMessage')
  const router = useRouter()
  const { projectSlug, messageId } = useParams()
  const [selectedList, setSelectedList] = useState()

  const {
    lists: { listAll },
    whatsAppMessage: { show }
  } = useSnapshot(globalStore)

  const {
    // eslint-disable-next-line no-unused-vars -- counter added due to bug in valtio's state, requiring an element that could update the page with changes to the text field
    messageBodyPartsItem, counter
  } = useSnapshot(whatsAppEditorStore)

  const params = { page: 1, perPage: 1000 }

  useEffect(() => {
    globalActions.lists.listAll(params)
    whatsAppMessageActions.setDraft()
  }, [])

  useEffect(() => {
    globalActions.whatsAppEditor.reset()
    if (messageId) {
      whatsAppMessageActions.show({ messageId })
    }
  }, [messageId])

  useEffect(() => {
    if (show?.data) {
      whatsAppEditorActions.createAllData(show.data?.contents)
      const filteredListData = listAll.data.filter(item => show.data?.listIds.includes(item.id))

      setSelectedList(filteredListData)
      setValue('name', show?.data?.name)
    }
  }, [show.data])

  const {
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm({
    mode: 'all',
  })

  const onSubmit = handleSubmit(async ({ isDraft }) => {
    const messageItems = messageBodyPartsItem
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

    const upsertMessageContentSchema = {
      contents: messageItems,
      platform: 'whatsapp'
    }

    const { isSuccess, response } = await globalActions.whatsAppMessage.edit({ messageId, upsertMessageContentSchema })

    if (isSuccess && response) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(isDraft ? `/projects/${projectSlug}/automations/messages` : `/projects/${projectSlug}/automations/messages/whatsapp/${messageId}/sending`)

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
    <>
    {(show.firstLoading || !selectedList)
      ? <div className="flex flex-col h-max w-full gap-8">
        <Box.Root
          loading={show.firstLoading}
          className="h-[184px] w-full rounded-lg"
        />
        <Box.Root
          loading={show.firstLoading}
          className="h-[184px] w-full rounded-lg"
        />
        <Box.Root
          loading={show.firstLoading}
          className="h-[690px] w-full rounded-lg"
        />
      </div>
      : (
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

            {show.firstLoading
              ? (<div className='pl-10 mt-[88px]'>
                <Box.Root loading={show.firstLoading} className='h-[280px] min-w-[432px] w-full rounded-2xl' />
              </div>)
              : (<div className='flex flex-row w-full justify-between'>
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
                )
            }
        </div>

        <SectionBox.Assembled title={t('title1')} subtitle={t('description1')} rootClassName='relative min-h-[290px]'>
          <div className='w-full flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px]'>{t('listLabelSelected')}</Label>
          </div>
          {selectedList.length > 0 &&
            <div className='w-full flex flex-col'>
              <div className='flex w-full flex-wrap gap-[10px] pt-4 max-w-[556px]'>
                {selectedList.map(itemList => (
                  <div key={itemList?.id} className='flex items-center justify-center gap-1 bg-gray-100 text-[10px] uppercase px-2 py-1 text-black-base rounded'>
                    <span className='flex w-max text-black-base font-bold truncate text-ellipsis break-all max-w-[141px]'>{itemList?.name}</span>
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
              setValue('isDraft', true)
              onSubmit()
            }}
          >
            {t('save')}
          </Button>

          <Button
            type='submit'
            variant='solid'
            size='large'
            className="min-w-[289px]"
            onClick={() => {
              setValue('isDraft', false)
            }}
          >
            {t('continue')}
          </Button>
        </div>
      </form>
        )}
    </>
  )
}
