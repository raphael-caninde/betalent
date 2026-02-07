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

export default function TagsDrawer () {
  const t = useTranslations('CreateTags')
  const t2 = useTranslations('LeadHistory.Drawer')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const [selectDrawerAction, setSelectDrawerAction] = useState('applyTag')
  const [selectedList, setSelectedList] = useState([])

  const {
    modal: { id, info },
    tags: { listAll },
    leadsControllers: { selectedLeadsId, selectedKanbanLeadsId },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    setSelectDrawerAction('applyTag')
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
      const kanbanLeads = info?.kanban ? selectedKanbanLeadsId.map(lead => lead.id) : []

      const batchApplyTagsToLeadsBody = {
        tagIds: [response.id],
        leadIds: info?.kanban ? kanbanLeads : selectedLeadsId
      }

      const { isSuccess: isSuccessApplyTag } = await globalActions.tags.applyMassTagsToLeads(batchApplyTagsToLeadsBody)

      if (isSuccessApplyTag) {
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })
        globalActions.leads.setRefetch()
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
    const kanbanLeads = info?.kanban ? selectedKanbanLeadsId.map(lead => lead.id) : []

    const batchApplyTagsToLeadsBody = {
      tagIds: tagsPayload,
      leadIds: info?.kanban ? kanbanLeads : selectedLeadsId
    }

    const { isSuccess, error } = await globalActions.tags.applyMassTagsToLeads(batchApplyTagsToLeadsBody)

    if (isSuccess) {
      globalActions.toast.open({
        title: t2('Toast.title'),
        description: t2('Toast.description'),
        type: 'success',
      })
      globalActions.leads.setRefetch()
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
    applyTag: (
      <>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-sm text-black-base">
              {t2('selectTitle')}
            </Label>
            <Select.Root
              items={listAll?.data?.map(list => ({ id: list.id, value: list.name, color: list.color }))}
              onSelectedItemChange={({ selectedItem }) => {
                if (!selectedList.some(item => item.id === selectedItem.id)) {
                  setSelectedList(prevState => ([
                    ...prevState,
                    selectedItem
                  ]))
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
                    items.map(({ id, value }, index) => (
                      <li
                        key={id}
                        value={value}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        className='cm-select-item truncate px-4 py-6'
                        {...getItemProps({ item: { id, value }, index })}
                      >
                        {value}
                      </li>
                    ))
                  }
                </Select.List>
              </div>
            </Select.Root>
          </div>
          <div className="flex flex-col gap-6">
            <div className="flex gap-4 flex-wrap">
              {
                selectedList.map(tag => (
                  <Chip
                    key={tag.id}
                    badgeColor={`#${tag.color}`}
                    onDelete={() => setSelectedList(list => list.filter(({ id }) => tag.id !== id))
                  }>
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
        <div className="flex flex-col gap-10">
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
              <div className="w-max max-w-[201px] py-[10px] px-4 flex gap-3 items-center rounded-[32px] bg-gray-100">
                <span
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: selectedColor }}
                />
                <p className="max-w-[141px] truncate text-sm font-medium leading-none text-primary-900">
                  {selectedName}
                </p>
              </div>
            </>
          )}
        </div>
      </>
    ),
  }

  return (
    <Sheet open={id === Drawers.APPLY_TAGS} onOpenChange={handleClose}>
      <SheetContent>
        <div className="flex flex-col h-full justify-between">
          <form onSubmit={onCreateTag} className="flex flex-col justify-between">
            <SheetHeader className="pb-[65px]">
              <SheetTitle>
                {t2('title2')}
                <span className='text-gray-700 text-xs leading-[150%] text-center px-[6px] py-[2px] ml-4 border border-gray-300 bg-white rounded-md'>
                  {selectedLeadsId.length} {selectedLeadsId.length > 1 ? t2('selectedContacts') : t2('selectedContact')}
                </span>

              </SheetTitle>
            </SheetHeader>
            <div className="flex justify-between gap-3 mb-10">
              <button
                type="button"
                onClick={() => setSelectDrawerAction('applyTag')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] min-w-[174px] max-w-[50%] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'applyTag' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Tags2 width={24} height={24} />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t2('applyTag')}</p>
              </button>
              <button
                type="button"
                onClick={() => setSelectDrawerAction('createTag')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] max-w-[50%] min-w-[174px] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'createTag' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Plus2 />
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
