'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { listsActions } from '@/store/ducks/lists'
import { useSnapshot } from 'valtio'
import { Button, Icons, Input, Label, TextArea } from '@clickmax/ui'
import { forwardRef, useEffect, useState } from 'react'
import { leadsDrawerFiltersActions } from '@/store/ducks/leadsDrawerFilters'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ListsSchema } from '@/schemas'
import { useErrors } from '@/hooks'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { AccordionFilter, CheckboxFilters } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'
import { BadgeFilter } from '@/components/atoms'

export default function EditListDrawer () {
  const t = useTranslations('Leads.Body.CreateList')
  const tEdit = useTranslations('EditList.Header')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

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
  } = useSnapshot(globalStore)

  const listId = info?.id

  const handleClose = () => modalActions.close()

  useEffect(() => {
    globalActions.lists.getListsFilters()
  }, [])

  useEffect(() => {
    globalActions.lists.show(listId)
  }, [listId])

  useEffect(() => {
    globalActions.leads.searchLeadsByFilter({ filter: filters, emptyEmail: true, emptyTelephone: true })
  }, [filters])

  useEffect(() => {
    if (lists.show.data) {
      setValue('name', lists.show.data.name)
      setValue('description', lists.show.data.description || '')
      if (lists.show.data.filter) {
        leadsDrawerFiltersActions.setAllFilters(lists.show.data?.filter)
      }

      setInitialDate(lists.show.data.filter?.dateRange?.from)
      setFinalDate(lists.show.data.filter?.dateRange?.to)
      if (lists.show.data.filter?.dateRange?.to && lists.show.data.filter?.dateRange?.from) {
        leadsDrawerFiltersActions.set('dateRange', { to: lists.show.data.filter?.dateRange?.to, from: lists.show.data.filter?.dateRange?.from })
      }
    }
  }, [lists.show.data])

  useEffect(() => {
    if (!id) {
      leadsDrawerFiltersActions.reset()
    }
  }, [id])

  const {
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ListsSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const editListBody = {
      name: data.name,
      description: data?.description,
      favorite: false,
      filter: filters,
    }

    const { isSuccess, error } = await globalActions.lists.edit({ listId, editListBody })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.edit'),
        description: t('Toast.editDescription'),
        type: 'success',
      })
      globalActions.leadsDrawerFilters.reset()
      listsActions.listAll()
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

  const CustomDatePicker = forwardRef(({ value, onClick, isOpen, error }, ref) => (
    <button
      type="button"
      className={cn('flex w-full items-center justify-between min-w-[180px] max-w-[180px] border border-gray-400 px-6 py-[10px] rounded-3xl gap-6',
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

  return (
    <Sheet open={id === Drawers.EDIT_LIST} onOpenChange={handleClose}>
      <SheetContent className="flex flex-col h-full pr-12">
        <SheetHeader>
          <SheetTitle>
            <div className="flex flex-col gap-4">
              <p className="text-black-base text-[22px] leading-[120%] font-semibold">
                {tEdit('title')}
              </p>
            </div>
          </SheetTitle>
        </SheetHeader>
        <div>
          <div className="mt-[46px] flex flex-col w-full gap-4">
            <div className="flex flex-wrap gap-2 w-full">
              <div className="flex flex-col gap-4 mb-4 w-full">
                <Label htmlFor="name" className="font-medium text-sm">
                  {t('nameListLabel')}
                </Label>
                <Input.Field
                  placeholder={t('nameListPlaceholder')}
                  id='name'
                  {...register('name')}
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
                  defaultValue={lists.show.data?.description}
                  onValueChange={value => setValue('description', value)}
                  className='placeholder:text-[#B7C2D2] text-[14px] font-manrope'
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
                      {t('funnel')}
                    </p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                    {lists?.listsFilters?.data?.funnels &&
                    lists?.listsFilters?.data?.funnels.length > 0
                      ? (
                      <>
                        {lists.listsFilters.data.tags.map(content => (
                          <CheckboxFilters
                            key={content.id}
                            content={content}
                            type="funnels"
                            filters={filters}
                          />
                        ))}
                      </>
                        )
                      : (
                      <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                        {t('emptyFunnel')}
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

            <div className="flex gap-4 w-full pb-[18px] flex-col">
            <p className='font-manrope text-[16px] font-semibold pb-4'>{t('filterByDate')}</p>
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
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 mt-auto pt-9">
          <Button
            onClick={() => onSubmit()}
            type="button"
            size="large"
            className="min-w-[286px]"
          >
            {tEdit('edit')}
          </Button>
          <button
            className="text-primary-800 text-sm leading-[120%] font-semibold px-2 py-4 w-[166px] rounded-3xl"
            type="button"
            onClick={() => {
              handleClose()
              leadsDrawerFiltersActions.reset()
              setFinalDate(null)
              setInitialDate(null)
              setInitialErrorDate(false)
              setFinalErrorDate(false)
            }}
          >
            {tEdit('back')}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
