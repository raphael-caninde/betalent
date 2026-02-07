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
import { Button, Label, Input, Select, Icons as IconsDs, TextArea } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ListsSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import { forwardRef, useEffect, useState } from 'react'
import { BadgeFilter, Icons } from '@/components/atoms'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { leadsDrawerFiltersActions } from '@/store/ducks/leadsDrawerFilters'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { AccordionFilter, CheckboxFilters } from '@/components/molecules'

export default function CreateListDrawer () {
  const t = useTranslations('Leads.MassListActionsDrawer')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const [selectDrawerAction, setSelectDrawerAction] = useState('applyList')
  const [selectedList, setSelectedList] = useState()

  const [initialDate, setInitialDate] = useState(null)
  const [finalDate, setFinalDate] = useState(null)
  const [initialErrorDate, setInitialErrorDate] = useState(false)
  const [finalErrorDate, setFinalErrorDate] = useState(false)
  const [isOpenInitialCalendar, setIsOpenInitialCalendar] = useState(false)
  const [isOpenFinalCalendar, setIsOpenFinalCalendar] = useState(false)

  const {
    leadsDrawersFilters: { filters, selectedItems },
    lists,
    leads: { leadsByFilter },
    modal: { id, info },
    leadsControllers: { selectedLeadsId, selectedKanbanLeadsId },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    setSelectDrawerAction('applyList')
    setSelectedList()
    reset()
  }

  useEffect(() => {
    globalActions.lists.getListsFilters()
    globalActions.lists.listAll()
    leadsDrawerFiltersActions.reset()
  }, [])

  useEffect(() => {
    globalActions.leads.searchLeadsByFilter({ filter: filters, emptyEmail: true, emptyTelephone: true })

    if (selectedItems) {
      leadsDrawerFiltersActions.applyFilter(false)
    }
  }, [filters])

  const { handleSubmit, setValue, reset, formState: { errors } } = useForm({
    resolver: selectDrawerAction === 'createList' && zodResolver(ListsSchema.create),
    mode: 'all',
  })

  const onCreateList = handleSubmit(async (data) => {
    const kanbanLeads = info?.kanban ? selectedKanbanLeadsId.map(lead => lead.id) : []

    const newData = {
      name: data.name,
      description: data?.description || '',
      favorite: false,
      filter: { ...filters, includes: info?.kanban ? kanbanLeads : selectedLeadsId }
    }

    const { isSuccess, error } = await globalActions.lists.create(newData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      leadsDrawerFiltersActions.reset()
      handleClose()

      return
    }

    if (error && !initialDate && finalDate) setInitialErrorDate(true)
    if (error && !finalDate && initialDate) setFinalErrorDate(true)

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const onApplyList = handleSubmit(async ({ listData }) => {
    const kanbanLeads = selectedKanbanLeadsId.map(lead => lead.id)
    const includesLeads = info?.kanban
      ? kanbanLeads.filter(id => !listData?.filter?.includes.includes(id))
      : selectedLeadsId.filter(id => !listData?.filter?.includes.includes(id))

    const includes = [
      ...new Set([...listData?.filter?.includes || [],
        ...includesLeads
      ])
    ]

    const editListBody = {
      name: listData?.name,
      description: listData?.description || '',
      favorite: listData?.favorite || false,
      filter: { ...listData?.filter, includes }
    }

    const { isSuccess, error } = await globalActions.lists.edit({ listId: listData.id, editListBody })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.edit'),
        description: t('Toast.editDescription'),
        type: 'success',
      })
      handleClose()

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const CustomDatePicker = forwardRef(({ value, onClick, isOpen, error }, ref) => (
    <button
      type="button"
      className={cn('flex w-full items-center bg-white justify-between min-w-[180px] max-w-[180px] border border-gray-400 px-6 py-[10px] rounded-3xl gap-6',
        error && 'border-[#ff6964]'
      )}
      onClick={onClick}
      ref={ref}
    >
      {value
        ? (
        <p className="text-sm text-black-base leading-[150%]">{value}</p>
          )
        : (
        <div className="flex gap-5">
          <p className="text-sm pl-[18px] text-black-base leading-[150%]">/</p>
          <p className="text-sm text-black-base leading-[150%]">/</p>
        </div>
          )}
      <Icons.ArrowDown
        className={cn('transition-all duration-300', { 'rotate-180': isOpen })}
      />
    </button>
  ))

  CustomDatePicker.displayName = 'CustomDatePicker'

  const tagDrawer = {
    applyList: (
      <>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-sm text-black-base">
              {t('title')}
            </Label>
            <Select.Root
              items={lists.listAll?.data?.map(list => ({ id: list.id, value: list.name, ...list }))}
              onSelectedItemChange={({ selectedItem }) => {
                setSelectedList(selectedItem)
                setValue('listData', selectedItem)
              }}
            >
              <div className='relative w-full max-w-[556px]'>
                <Select.Button
                  className={cn('bg-white border border-gray-400 rounded-3xl py-[11px] px-6 items-center', lists.listAll?.data?.length === 0 && 'cursor-not-allowed hover:border-gray-400')}
                  placeholder={t('select')}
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
                <Select.List className={cn('absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all', lists.listAll?.data?.length === 0 && 'hidden')}>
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
          <div className="flex flex-col gap-6">
            <div className="flex gap-4 flex-wrap">
              {
                selectedList && (
                  <div className='max-w-max py-[8px] px-4 flex gap-3 items-center rounded-3xl border '>
                    <button onClick={() => setSelectedList()}>
                      <Icons.Close2 stroke='#61666d' />
                    </button>
                    <p className='text-sm font-medium truncate max-w-[97px] leading-none text-gray-700'>
                      {selectedList?.name}
                    </p>
                  </div>
                )
              }
            </div>
          </div>
        </div>
      </>
    ),
    createList: (
      <>
        <div className="flex flex-col w-full gap-4">
          <div className="flex flex-wrap gap-2 w-full">
            <div className="flex flex-col gap-4 mb-4 w-full">
              <Label htmlFor="name" className="font-medium text-sm">
                {t('nameListLabel')}
              </Label>
              <Input.Field
                placeholder={t('nameListPlaceholder')}
                onChange={e => setValue('name', e.target.value)}
                error={'name' in errors}
                textError={'name' in errors}
              />
            </div>
            <div className="flex flex-col w-full gap-4">
              <Label htmlFor="description" className="font-medium text-sm">
                {t('descriptionLabel')}
              </Label>
              <TextArea
                placeholder={t('descriptionPlaceholder')}
                maxLength={160}
                onValueChange={value => setValue('description', value)}
                className='text-[14px] font-manrope'
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full">
            {selectedItems.map((item, idx) => (
              <BadgeFilter
                key={idx}
                item={item}
                type={t(item?.type)}
                onClick={() => {
                  leadsDrawerFiltersActions.remove(item?.type, item?.id)
                  leadsDrawerFiltersActions.removeSelectedItem({
                    name: item?.name,
                    id: item?.id,
                    type: item?.type,
                  })
                }}
              />
            ))}
          </div>
          <div className='flex gap-2 pb-7 border-t border-[#D9D9D9] pt-5'>
            <p className='font-manrope font-semibold text-black-base text-[18px]'>{t('definition')}</p>
            <div className='border border-[#D0D5DD] rounded-md flex justify-center items-center p-1'>
              <p className='text-[#61666D] text-xs'> {(leadsByFilter && leadsByFilter.data?.length > 0) ? leadsByFilter.meta.itens : 0} {leadsByFilter.meta.itens !== 1 ? t('contacts') : t('contact')} </p>
            </div>
          </div>
          <div>
            <AccordionPrimitive.Root
              className="w-full border-b border-[#D9D9D9] pb-5"
              type="single"
              collapsible
            >
              <AccordionFilter.AccordionItem value="item-1">
                <AccordionFilter.AccordionTrigger>
                  <p className="text-base leading-[120%] text-black-base font-manrope font-semibold">
                    {t('projects')}
                  </p>
                </AccordionFilter.AccordionTrigger>
                <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.projects &&
                  lists?.listsFilters?.data?.projects.length > 0
                    ? (
                    <>
                      {lists.listsFilters.data.projects.map(content => (
                        <CheckboxFilters
                          key={content.id}
                          content={content}
                          type="projects"
                          filters={filters}
                        />
                      ))}
                    </>
                      )
                    : (
                    <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                      {t('emptyProjects')}
                    </p>
                      )}
                </AccordionFilter.AccordionContent>
              </AccordionFilter.AccordionItem>
            </AccordionPrimitive.Root>
          </div>

          <div>
            <AccordionPrimitive.Root
              className="w-full border-b border-[#D9D9D9] pb-5"
              type="single"
              collapsible
            >
              <AccordionFilter.AccordionItem value="item-1">
                <AccordionFilter.AccordionTrigger>
                  <p className="text-base leading-[120%] text-black-base font-manrope font-semibold">
                    {t('tags')}
                  </p>
                </AccordionFilter.AccordionTrigger>
                <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.tags &&
                  lists?.listsFilters?.data?.tags.length > 0
                    ? (
                    <>
                      {lists.listsFilters.data.tags.map(content => (
                        <CheckboxFilters
                          key={content.id}
                          content={content}
                          type="tags"
                          filters={filters}
                        />
                      ))}
                    </>
                      )
                    : (
                    <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                      {t('emptyTags')}
                    </p>
                      )}
                </AccordionFilter.AccordionContent>
              </AccordionFilter.AccordionItem>
            </AccordionPrimitive.Root>
          </div>

          <div>
            <AccordionPrimitive.Root
              className="w-full pb-5 overflow-visible"
              type="single"
              defaultValue='item-1'
              collapsible
            >
              <AccordionFilter.AccordionItem value="item-1" className='overflow-visible'>
                <AccordionFilter.AccordionTrigger>
                  <p className="text-base leading-[120%] text-black-base font-manrope font-semibold">
                    {t('filterByDate')}
                  </p>
                </AccordionFilter.AccordionTrigger>
                <AccordionFilter.AccordionContent>
                  <div className='flex'>
                    <div className="flex flex-col w-full justify-between gap-3">
                      <p className="text-sm leading-[120%] text-black-base">
                        {t('initialDate')}
                      </p>
                      <div className="flex w-full">
                        <DatePicker
                          onCalendarOpen={() => setIsOpenInitialCalendar(true)}
                          onCalendarClose={() => setIsOpenInitialCalendar(false)}
                          popperClassName="ml-8"
                          dateFormat="dd/MM/yyyy"
                          customInput={
                            <CustomDatePicker isOpen={isOpenInitialCalendar} error={initialErrorDate} />
                          }
                          selected={initialDate}
                          onChange={(date) => {
                            setInitialDate(date)
                            setInitialErrorDate(false)
                            leadsDrawerFiltersActions.set('dateRange', {
                              from: date,
                              to: finalDate,
                            })
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-3">
                      <p className="text-sm leading-[120%] text-black-base">
                        {t('finalDate')}
                      </p>
                      <div className="flex w-full">
                        <DatePicker
                          onCalendarOpen={() => setIsOpenFinalCalendar(true)}
                          onCalendarClose={() => setIsOpenFinalCalendar(false)}
                          popperClassName="!-left-[35px]"
                          dateFormat="dd/MM/yyyy"
                          customInput={
                            <CustomDatePicker isOpen={isOpenFinalCalendar} error={finalErrorDate} />
                          }
                          selected={finalDate}
                          onChange={(date) => {
                            setFinalDate(date)
                            setFinalErrorDate(false)
                            leadsDrawerFiltersActions.set('dateRange', {
                              from: initialDate,
                              to: date,
                            })
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </AccordionFilter.AccordionContent>
              </AccordionFilter.AccordionItem>
            </AccordionPrimitive.Root>
          </div>
        </div>
      </>
    ),
  }

  return (
    <Sheet open={id === Drawers.MASS_CREATE_LISTS} onOpenChange={handleClose}>
      <SheetContent>
        <div className="flex flex-col h-full justify-between">
          <form onSubmit={onCreateList} className="flex flex-col justify-between">
            <SheetHeader className="pb-[65px]">
              <SheetTitle>
                {t('title')}
                <span className='text-gray-700 text-xs leading-[150%] text-center px-[6px] py-[2px] ml-4 border border-gray-300 bg-white rounded-md'>
                  {selectedLeadsId.length} {selectedLeadsId.length > 1 ? t('selectedContacts') : t('selectedContact')}
                </span>

              </SheetTitle>
            </SheetHeader>
            <div className="flex justify-between gap-3 mb-10">
              <button
                type="button"
                onClick={() => setSelectDrawerAction('applyList')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] min-w-[174px] max-w-[50%] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'applyList' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Tags2 width={24} height={24} />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t('addLeadToList')}</p>
              </button>
              <button
                type="button"
                onClick={() => setSelectDrawerAction('createList')}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] max-w-[50%] min-w-[174px] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'createList' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Plus2 />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t('createNewList')}</p>
              </button>
            </div>
            {tagDrawer[selectDrawerAction]}
          </form>
          <SheetFooter
            className={cn(
              'sm:flex-col sm:items-center sm:justify-center gap-4 pt-8'
            )}
          >
            {selectDrawerAction === 'createList'
              ? <Button type="submit" onClick={() => onCreateList()} className="min-w-[286px] py-4 px-6" disabled={selectDrawerAction === 'initial'} >
                {t('create')}
              </Button>
              : <Button type="submit" onClick={() => onApplyList()} className="min-w-[286px] py-4 px-6" disabled={selectDrawerAction === 'initial' || !selectedList} >
              {t('add')}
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
