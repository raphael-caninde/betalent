'use client'

import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers, FormKeys } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Label, Input } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { TagsSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import { useEffect } from 'react'
import { Chip } from '@/components/atoms/Chip'

const defaultColors = [
  '#A821D8',
  '#006CEA',
  '#05FFF0',
  '#2FE21F',
  '#FA2D00',
  '#F88600',
  '#FFD600',
  '#B8B8B8',
  '#1b0570',
]

export default function CreateTagsDrawer () {
  const t = useTranslations('CreateTags')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    leads: { showFirstKanbanSettings },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
    formState: { isSubmitSuccessful }
  } = useForm({
    resolver: zodResolver(TagsSchema.tags),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      name: data.name,
      color: data.color.replace(/#/g, ''),
    }

    const { isSuccess, error, response } = await globalActions.tags.create(newData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      globalActions.tags.listAll()

      if (info?.kanban) {
        globalActions.leads.setTagsOnKanbanSettings({
          id: showFirstKanbanSettings?.data?.id,
          tags: [...showFirstKanbanSettings?.data?.tags.map(tag => tag.id), response?.id],
        })
      }

      handleClose()

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const open = id === Drawers.CREATE_TAGS

  useEffect(() => {
    if (isSubmitSuccessful || !open) reset({ name: '', color: '' })
  }, [isSubmitSuccessful, open, reset])

  return (
    <Sheet
      open={open}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col h-full pr-12'>
        <SheetHeader className='pb-10'>
          <SheetTitle>
          {t('title')}
          </SheetTitle>
        </SheetHeader>
        <form id={FormKeys.CREATE_TAGS} onSubmit={onSubmit} className='flex flex-col justify-between'>
          <div className='flex flex-col gap-10'>
            <div className='flex flex-col gap-4'>
              <Label className='font-medium text-sm text-black-base' >{t('name')}</Label>
              <Input.Field placeholder={t('placeholderName')} {...register('name')} />
            </div>
            <hr />
            <div className='flex flex-col gap-6'>
              <Label className='font-medium text-sm text-black-base'>{t('selectColor')}</Label>
              <div className='flex items-center gap-2'>
                {
                  defaultColors.map((color, index) => (
                    <Button
                      type='button'
                      key={index}
                      className={cn('w-8 h-8 rounded', watch('color') === color && 'ring-4 ring-primary-900')}
                      style={{ backgroundColor: color }}
                      onClick={() => setValue('color', color)} />
                  ))
                }
              </div>
              <div className='flex gap-4 items-center'>
                <p className='text-sm font-medium text-gray-500'>{t('setColor')}</p>
                <Input.Field defaultValue='#' maxLength={7} className='max-w-[155px] py-[10px] px-[14px]' onChange={e => setValue('color', e.target.value)} />
              </div>
            </div>
            {
              watch('color') && watch('name') && (
                <>
                  <hr />
                  <Chip badgeColor={watch('color')}>{ watch('name')}</Chip>
                </>
              )
            }
          </div>
        </form>
        <SheetFooter className={cn('flex sm:flex-col sm:items-center justify-center gap-4 mt-auto pt-9')}>
          <Button type='submit' form={FormKeys.CREATE_TAGS} className='btn min-w-[286px] py-4 px-6'>{t('create')}</Button>
          <Button type='button' onClick={handleClose} className='btn-outlined min-w-[286px] border-none text-primary-800'>{t('cancel')}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
