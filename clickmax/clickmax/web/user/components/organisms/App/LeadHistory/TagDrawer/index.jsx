'use client'

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Label, Input, Select, Icons as IconsDs } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { TagsSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import { useEffect, useState } from 'react'
import { Icons } from '@/components/atoms'
import { useParams } from 'next/navigation'
import { tagsActions } from '@/store/ducks/tags'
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
  const t2 = useTranslations('LeadHistory.Drawer')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const [selectDrawerAction, setSelectDrawerAction] = useState('initial')
  const [selectedList, setSelectedList] = useState([])

  const { leadId } = useParams()

  const {
    modal: { id },
    tags: { listAll }
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    setSelectDrawerAction('initial')
    setSelectedList([])
    reset()
  }

  useEffect(() => {
    tagsActions.listAll()
  }, [])

  const { handleSubmit, register, watch, setValue, reset } = useForm({
    resolver: selectDrawerAction === 'createTag' && zodResolver(TagsSchema.tags),
    mode: 'all',
  })

  const onCreateTag = handleSubmit(async (data) => {
    const newData = {
      name: data.name,
      color: data.color.replace(/#/g, ''),
    }

    const { isSuccess, error, response } = await globalActions.tags.create(newData)

    if (isSuccess && response) {
      const { isSuccess: isSuccessApplyTag } = await globalActions.tags.applyTagToLeads({
        applyTagsToLeadBody: { tagIds: response.id },
        leadId
      })

      if (isSuccessApplyTag) {
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })
        globalActions.tags.listAll()
        globalActions.leads.show(leadId)
        handleClose()
        return
      }
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const onApplyTag = handleSubmit(async () => {
    const tagsPayload = selectedList.map(tag => tag.id)

    const { isSuccess, error } = await globalActions.tags.applyTagToLeads({
      applyTagsToLeadBody: { tagIds: tagsPayload },
      leadId
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t2('Toast.title'),
        description: t2('Toast.description'),
        type: 'success',
      })
      globalActions.tags.listAll()
      globalActions.leads.show(leadId)
      handleClose()

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const selectedColor = watch('color')
  const selectedName = watch('name')

  const tagDrawer = {
    initial: <></>,
    applyTag: (
      <>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-sm text-black-base">
              {t2('selectTitle')}
            </Label>
            <Select.Root
              items={listAll?.data?.map(list => ({ id: list.id, value: list.name, color: list.color }))}
              onSelectedItemChange={({ selectedItem }) => {
                if (!selectedList.some(item => item.id === selectedItem.id)) {
                  setSelectedList(prevState => ([...prevState, selectedItem]))
                }
              }}
            >
              <div className='relative w-full max-w-[556px]'>
                <Select.Button
                  className={cn('bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center', listAll?.data?.length === 0 && 'cursor-not-allowed hover:border-gray-400')}
                  placeholder={t2('placeholder')}
                >
                  {({ selectedItem, items, isOpen, placeholder }) => (
                    <>
                      <div className='flex w-full items-center gap-2 truncate'>
                        <p className='cm-select-text-button'>
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {(isOpen && items.length > 0) ? <IconsDs.UpArrow /> : <IconsDs.ArrowDown />}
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
              </div>
            </Select.Root>
          </div>
          <hr />
          <div className="flex flex-col gap-4">
            {selectedList.length > 0 &&
              <Label className="font-medium text-sm text-black-base">
                {t2('tagList')}
              </Label>
            }
            <div className="flex gap-3 flex-wrap">
              {
                selectedList.map((tag, index) => (
                  <Chip key={index} badgeColor={`#${tag.color}`} size='small'>
                    {tag.value}
                  </Chip>
                ))
              }
            </div>
          </div>
        </div>
      </>
    ),
    createTag: (
      <>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-sm text-black-base">
              {t('name')}
            </Label>
            <Input.Field
              placeholder={t('placeholderName')}
              {...register('name')}
            />
          </div>
          <hr />
          <div className="flex flex-col gap-6">
            <Label className="font-medium text-sm text-black-base">
              {t('selectColor')}
            </Label>
            <div className="flex items-center gap-2">
              {defaultColors.map((color, index) => (
                <Button
                  type="button"
                  key={index}
                  className={cn('w-8 h-8 rounded', selectedColor === color && 'ring-4 ring-primary-900'
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setValue('color', color)}
                />
              ))}
            </div>
            <div className="flex gap-4 items-center">
              <p className="text-sm font-medium text-gray-500">
                {t('setColor')}
              </p>
              <Input.Field
                defaultValue="#"
                maxLength={7}
                className="max-w-[155px] py-[10px] px-[14px]"
                onChange={e => setValue('color', e.target.value)}
              />
            </div>
          </div>
          {(selectedColor && selectedName) && (
            <>
              <hr />
              <Chip badgeColor={selectedColor}>
                {selectedName}
              </Chip>
            </>
          )}
        </div>
      </>
    ),
  }

  return (
    <Sheet open={id === Drawers.LEAD_TAGS} onOpenChange={handleClose}>
      <SheetContent>
        <div className="flex flex-col h-full justify-between">
          <form onSubmit={onCreateTag} className="flex flex-col justify-between">
            <SheetHeader className="pb-10">
              <SheetTitle>{t2('title')}</SheetTitle>
            </SheetHeader>
            <div className="flex justify-between gap-3 mb-10">
              <button
                type="button"
                onClick={() => setSelectDrawerAction('applyTag')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[63px] max-h-[63px] min-w-[174px] max-w-[50%] gap-3 border rounded-lg border-gray-300',
                  selectDrawerAction === 'applyTag' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.TagModel />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t2('applyTag')}</p>
              </button>
              <button
                type="button"
                onClick={() => setSelectDrawerAction('createTag')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[63px] max-h-[63px] max-w-[50%] min-w-[174px] gap-3 border rounded-lg border-gray-300',
                  selectDrawerAction === 'createTag' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Tags width={19} height={18} stroke='#494B4F' />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t2('createTag')}</p>
              </button>
            </div>
            {tagDrawer[selectDrawerAction]}
          </form>
          <SheetFooter
            className={cn(
              'sm:flex-col sm:items-center sm:justify-center gap-4'
            )}
          >
            {selectDrawerAction === 'createTag'
              ? <Button type="submit" onClick={() => onCreateTag()} className="min-w-[286px] py-4 px-6" disabled={selectDrawerAction === 'initial'} >
                {t('create')}
              </Button>
              : <Button type="submit" onClick={() => onApplyTag()} className="min-w-[286px] py-4 px-6" disabled={selectDrawerAction === 'initial' || selectedList.length === 0} >
              {t2('apply')}
            </Button>}
            <Button
              type="button"
              variant='outlined'
              onClick={handleClose}
              className="min-w-[286px] ring-0 text-primary-800"
            >
              {t('cancel')}
            </Button>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  )
}
