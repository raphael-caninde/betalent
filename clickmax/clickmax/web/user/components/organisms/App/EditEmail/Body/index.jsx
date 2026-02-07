'use client'

import { useTranslations } from 'next-intl'
import { Box, Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { emailMessageActions } from '@/store/ducks/emailMessage'
import { EditorTextEmail } from '@/components/molecules'
import { zodResolver } from '@hookform/resolvers/zod'
import { MessagesSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { checkLeadsInLists } from '@/utils/checkLeadsInLists'

export default function Body () {
  const tBody = useTranslations('CreateEmail.Body')
  const { projectSlug, messageId } = useParams()
  const router = useRouter()
  const params = { page: 1, perPage: 1000 }

  const {
    lists: { listAll },
    emailMessage: { messageBodyPartsItem, show, listAllSenderSignatures },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (messageId) {
      globalActions.emailMessage.show({ messageId })
    }
  }, [messageId])

  useEffect(() => {
    globalActions.lists.listAll(params)
    globalActions.emailMessage.reset()
    globalActions.emailMessage.listAllSenderSignatures(params)
  }, [])

  const {
    handleSubmit,
    setValue,
    watch,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(MessagesSchema.emailEdit),
    mode: 'all'
  })

  useEffect(() => {
    if (show?.data?.contents?.length > 0) {
      emailMessageActions.setContentMessage({
        content: show.data.contents[0]?.content,
      })

      setValue('name', show.data.name)
      setValue('emailSenderSignatureId', show.data.emailSenderSignatureId)
      setValue('emailSubject', show.data.emailSubject)
    }
  }, [show.data])

  const onSubmit = handleSubmit(async (data) => {
    const contents = globalActions.emailMessage.processContents(messageBodyPartsItem)

    const { isSuccess, response } = await globalActions.emailMessage.edit({
      messageId,
      upsertMessageContentSchema: { contents, platform: 'email' },
    })

    const editMessageSchema = { emailSenderSignatureId: data.emailSenderSignatureId }
    const { isSuccess: isSuccessBodyEdit } =
      await globalActions.emailMessage.editMessageBody({
        messageId,
        editMessageSchema,
      })

    if (isSuccess && response && !data.isDraft && isSuccessBodyEdit) {
      const { isSuccess: isSendSuccess } =
        await globalActions.emailMessage.send({ messageId, sendMessageBody: { extraLeadIds: [], extraListIds: [] } })

      if (isSendSuccess) {
        globalActions.toast.open({
          title: tBody('Toast.sendTitle'),
          description: tBody('Toast.sendDescription'),
          type: 'success',
        })

        router.push(`/projects/${projectSlug}/automations/messages`)
        return
      }
    }

    if (isSuccess && response && data.isDraft) {
      globalActions.toast.open({
        title: tBody('Toast.title'),
        description: tBody('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/automations/messages`)

      return
    }

    globalActions.toast.open({ type: 'error' })
  })

  const getListNames = () => {
    const listIds = show.data?.listIds
    const listAllLists = listAll?.data

    if (!listIds && !listAllLists) {
      return []
    }

    const ListNames = listIds.map((id) => {
      const item = listAllLists.find(obj => obj.id === id)
      return item ? item.name : null
    }).filter(name => name !== null)

    return ListNames
  }

  const senderId = watch('emailSenderSignatureId')
  const emailData = listAllSenderSignatures?.data.find(item => item.id === senderId)

  return (
    <>
      {show.firstLoading && !emailData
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
        <form onSubmit={onSubmit} className="flex flex-col gap-8">
          <SectionBox.Assembled
            title={tBody('MessageData.title')} subtitle={tBody('MessageData.subtitle')}
          >
            <div className='flex flex-col gap-4 mb-10 mt-4'>
              <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{tBody('MessageData.name')}</Label>
              <Input.Field
                {...register('name')}
                id='name'
                placeholder={tBody('MessageData.namePlaceholder')}
                error={'name' in errors}
              />
            </div>

            <div className="flex flex-col gap-4 mb-10">
              <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' >{tBody('MessageData.send')}</Label>
              <div className="flex gap-x-2 items-center">
                <Select.Root
                  selectedItem={{
                    id: emailData?.id,
                    value: emailData?.emailAddress,
                  }}
                  items={listAllSenderSignatures?.data?.map(list => ({
                    id: list.id,
                    value: list.emailAddress,
                  }))}
                  onSelectedItemChange={({ selectedItem }) => {
                    if (!selectedItem) {
                      return
                    }
                    setValue('emailSenderSignatureId', selectedItem.id)
                  }}
                >
                  <div className="relative w-full max-w-[556px]">
                    <Select.Button
                      className={cn(
                        'bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center',
                        listAllSenderSignatures?.data.length === 0 &&
                          'cursor-not-allowed hover:border-gray-400'
                      )}
                      placeholder={tBody('MessageData.sendPlaceholder')}
                      hasError={'emailSenderSignatureId' in errors}
                    >
                      {({ selectedItem, items, isOpen, placeholder }) => (
                        <>
                          <div className="flex w-full items-center gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedItem ? selectedItem.value : placeholder}
                            </p>
                          </div>
                          {isOpen && items.length > 0
                            ? (
                            <Icons.UpArrow />
                              )
                            : (
                            <Icons.ArrowDown />
                              )}
                        </>
                      )}
                    </Select.Button>
                    <Select.List
                      className={cn(
                        'absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all',
                        listAllSenderSignatures?.data?.length === 0 && 'hidden'
                      )}
                    >
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => {
                          return (
                            <li
                              className="cm-select-item truncate px-4 py-6"
                              value={item.value}
                              key={item.id}
                              data-state={
                                highlightedIndex === index
                                  ? 'selected'
                                  : 'unselected'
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
                  </div>
                </Select.Root>
              </div>
              <p className='mt-4 text-xs font-bold text-gray-600'>
                {tBody('MessageData.domainLink')}
                <Link
                  href='/domains'
                  target='_blank'
                  className='font-semibold text-primary-800'
                >
                  {tBody('MessageData.domainLinkButton')}
                </Link>
              </p>
            </div>

            <div className='flex flex-col gap-4 mb-10 mt-4'>
              <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{tBody('MessageData.subject')}</Label>
              <Input.Field
                {...register('emailSubject')}
                id='emailSubject'
                placeholder={tBody('MessageData.subjectPlaceholder')}
                error={'emailSubject' in errors}
              />
            </div>
          </SectionBox.Assembled>

          <div className="w-full p-6 rounded-2xl bg-white">
            <p className='text-[22px] font-semibold text-black-base pb-6'>{tBody('MessageContent.title')}</p>
            {messageBodyPartsItem[0].content !== '' && <EditorTextEmail
              initialContent={messageBodyPartsItem[0].content}
              updateContentState={emailMessageActions.setContentMessage}
            />}
          </div>

          <SectionBox.Assembled title={tBody('Recipient.title')} subtitle={tBody('Recipient.subtitle')}>
            <div className="flex flex-col gap-4 mb-10">
              <Label className="font-medium">
                {tBody('Recipient.list')}
              </Label>
              <>
                {show.data?.listIds && show.data?.listIds?.length > 0 && (
                  <div className="w-full flex flex-col">
                    <div className="flex w-full flex-wrap gap-[10px] pt-4 max-w-[556px]">
                      {getListNames().map(itemList => (
                        <div
                          key={itemList}
                          className="flex items-center justify-center gap-1 bg-gray-100 text-[10px] uppercase px-2 py-1 text-black-base rounded"
                        >
                          <span className="flex w-max text-black-base font-bold truncate text-ellipsis break-all max-w-[141px]">
                            {itemList}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className='flex justify-between gap-x-4 px-6 py-5 mt-8 max-w-[556px]'>
                      <div className='flex items-center gap-x-2'>
                        <Icons.Leads width={24} height={24} />
                        <p className='text-[#000] text-sm font-medium leading-[120%] -tracking-[0.07px]'>{tBody('Recipient.contacts')}</p>
                      </div>
                      <p className='text-primary-700 text-[22px] font-semibold leading-[120%] -tracking-[0.44px]'>{checkLeadsInLists(show.data?.listIds, listAll?.data)}</p>
                    </div>
                  </div>
                )}
              </>
            </div>
          </SectionBox.Assembled>

          <div className="flex w-full mt-8 border-none justify-end gap-2">
            <Button
              asChild
              type='button'
              size="large"
              variant="outlined"
              className="min-w-[166px] ring-0 text-primary-800"
            >
              <Link href={`/projects/${projectSlug}/automations/messages`}>
                {tBody('cancel')}
              </Link>
            </Button>

            <Button
              type="button"
              variant="outlined"
              size="large"
              className="min-w-[241px]"
              onClick={() => {
                setValue('isDraft', true)
                onSubmit()
              }}
            >
              {tBody('draft')}
            </Button>

            <Button
              type="submit"
              variant="solid"
              size="large"
              className="min-w-[241px]"
              onClick={() => {
                setValue('isDraft', false)
              }}
            >
              {tBody('done')}
            </Button>
          </div>
        </form>
          )}
    </>
  )
}
