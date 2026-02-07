'use client'

import { MessagesSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { emailSettingsActions } from '@/store/ducks/emailSettings'
import { cn } from '@/utils/classnames'
import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('ConfigEmail.CreateEmail')

  const { projectSlug } = useParams()

  const router = useRouter()

  const {
    emailSettings: { showDomains },
  } = useSnapshot(globalStore)

  useEffect(() => {
    emailSettingsActions.showDomains({ params: { postmarkVerified: true } })
  }, [])

  const {
    handleSubmit,
    setValue,
    formState: { errors },
    register,
  } = useForm({
    resolver: zodResolver(MessagesSchema.createSettingsEmail),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess } = await emailSettingsActions.createSignature({ createSenderSignatureBody: data })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/automations/messages/email/settings`)

      return
    }

    globalActions.toast.open({ type: 'error' })
  })

  return (
      <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
        <SectionBox.Assembled title={t('sectionTitle')} subtitle={t('sectionDescription')}>
          <div className='flex flex-col gap-4 mb-10 mt-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('labelSelect')}</Label>
            <p className='text-sm text-gray-500 leading-[150%]'>{t('subtitleSelect')}</p>
            <Select.Root
              items={showDomains?.data.map(list => ({ id: list.id, value: list.domainName }))}
              onSelectedItemChange={({ selectedItem }) => {
                if (!selectedItem) {
                  return
                }
                setValue('domainId', selectedItem.id)
                setValue('domainName', selectedItem.value)
                setValue('fromEmail', `@${selectedItem.value}`)
              }}
            >
              <div className='relative w-full'>
                <Select.Button
                  className={cn('bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center', showDomains?.data?.length === 0 && 'cursor-not-allowed hover:border-gray-400')}
                  placeholder={t('placeholderSelect')}
                  hasError={'domainId' in errors}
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
                <Select.List className={cn('absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all', showDomains?.data?.length === 0 && 'hidden')}>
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
              </div>
            </Select.Root>
          </div>
          <div className='flex flex-col gap-4 mb-10'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('label1')}</Label>
            <p className='text-sm text-gray-500 leading-[150%]'>{t('subtitle1')}</p>
            <Input.Field
              {...register('fromEmail')}
              // onChange={e => setValue('fromEmail', e.target.value)}
              id='fromEmail'
              placeholder={t('placeholder')}
              error={'fromEmail' in errors}
            />
          </div>
          <div className='flex flex-col gap-4 mb-10'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('label3')}</Label>
            <p className='text-sm text-gray-500 leading-[150%]'>{t('subtitle3')}</p>
            <Input.Field
              {...register('name')}
              id='name'
              placeholder={t('placeholder3')}
              error={'name' in errors}
            />
          </div>
          <div className='flex flex-col gap-4 mb-10'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('label2')}</Label>
            <p className='text-sm text-gray-500 leading-[150%]'>{t('subtitle2')}</p>
            <Input.Field
              {...register('replyToEmail')}
              id='replyToEmail'
              placeholder={t('placeholder2')}
            />
          </div>
        </SectionBox.Assembled>
        <div className='flex w-full mt-8 border-none justify-end gap-2'>
          <Button asChild className="btn-outlined min-w-[166px] border-none text-primary-800">
            <Link href={`/projects/${projectSlug}/automations/messages/email/settings`}>
              {t('cancel')}
            </Link>
          </Button>

          <Button
            type='submit'
            className="min-w-[288px]"
          >
            {t('save')}
          </Button>
        </div>
      </form>
  )
}
