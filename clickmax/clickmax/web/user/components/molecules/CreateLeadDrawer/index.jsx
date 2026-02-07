'use client'
import { useEffect, useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore, globalActions } from '@/store'
import { leadsActions } from '@/store/ducks/leads'
import { tagsActions } from '@/store/ducks/tags'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import LeadSchema from '@/schemas/lead'
import { Label, Input, Button, Select, Icons, ErrorField } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/atoms'
import { useErrors } from '@/hooks'
import { AccordionFilter } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'
import { Chip } from '@/components/atoms/Chip'
import { InputPhone } from '@/components/atoms/InputPhone'

export default function CreateLeadDrawer () {
  const [selectedTags, setSelectedTags] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  const t = useTranslations('Leads.Body.CreateContact')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LeadSchema.create),
    mode: 'onSubmit',
  })

  const handleSelectChange = ({ selectedItem }) => {
    if (selectedItem) {
      const isAlreadySelected = selectedTags.some(tag => tag.id === selectedItem.id)

      if (!isAlreadySelected) {
        const newSelectedTags = [...selectedTags, selectedItem]
        setSelectedTags(newSelectedTags)
        setValue('tagIds', newSelectedTags.map(tag => tag.id))
      }
    }
  }

  const removeSelectedTag = (id) => {
    setValue('tagIds', [])
    setSelectedTags(selectedTags.filter(tag => tag.id !== id))
  }

  const check = watch('terms')

  const {
    modal: { id, info },
    tags: { listAll }
  } = useSnapshot(globalStore)

  useEffect(() => {
    tagsActions.listAll()
  }, [])

  useEffect(() => {
    if (id !== Drawers.CREATE_CONTACT) {
      reset()
      setSelectedTags([])
      setIsOpen(false)
    }
  }, [id, reset])

  useEffect(() => {
    if (info) {
      setSelectedTags([info])
      setValue('tagIds', [info.id])
    }
  }, [info])

  const handleClose = () => {
    modalActions.close()
    reset()
  }

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      ...data,
    }
    const { isSuccess, error } = await leadsActions.create(newData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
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

  return (
    <Sheet open={id === Drawers.CREATE_CONTACT} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col h-full'>
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col h-full'>
          <div className='flex flex-col gap-8 mt-10 h-full'>
            <div className='flex flex-col'>
              <Label htmlFor='name' className='mb-4 font-medium text-sm'>{t('name')}</Label>
              <Input.Field
                {...register('name')}
                id='name'
                placeholder={t('namePlaceholder')}
                error={'name' in errors}
                textError={errors.name && t(errors.name.message)}
              />
            </div>
            <div className='flex flex-col'>
              <Label htmlFor='email' className='mb-4 font-medium text-sm'>{t('email')}</Label>
              <Input.Field
                {...register('email')}
                id='email'
                placeholder={t('emailPlaceholder')}
                error={'email' in errors}
                textError={errors.email && t(errors.email.message)}
              />
            </div>
            <div className='flex flex-col w-full'>
              <Label htmlFor='telephone' className='mb-4 font-medium text-sm'>{t('telephone')}</Label>
              <InputPhone
                value={watch('telephone')}
                onChange={value => setValue('telephone', value)}
                error={!!errors.telephone}
              />
              {errors.telephone && <ErrorField>{t(errors.telephone.message)}</ErrorField>}
            </div>
            <div className='flex gap-4 items-center w-full'>
              <Checkbox
                checkboxClass='min-w-[24px]'
                label={<p className='text-xs font-medium text-black-base'>{t('check')}</p>}
                onCheckedChange={(checked) => {
                  setValue('terms', checked)
                }}
              />
            </div>
            <div>
              <AccordionPrimitive.Root
                className="w-full border-t border-[#D9D9D9] pt-5"
                type="single"
                defaultValue={info?.id && 'item-1'}
                collapsible
              >
                <AccordionFilter.AccordionItem value="item-1" className={cn(
                  isOpen || info ? 'overflow-visible' : 'overflow-hidden',
                )}>
                  <AccordionFilter.AccordionTrigger>
                    <p className="text-base leading-[120%] text-black-base font-manrope font-semibold">
                      {t('tag')}
                    </p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent className={cn(
                    isOpen || info ? 'overflow-visible' : 'overflow-hidden',
                  )}
                    childrenClassName='px-0 gap-4'
                    onAnimationEnd={(e) => {
                      if (e.animationName === 'slideDown') {
                        setIsOpen(true)
                      } else if (e.animationName === 'slideUp') {
                        setIsOpen(false)
                      }
                    }}>
                    <Label className='font-medium text-sm'>{t('tagDescription')}</Label>
                    <Select.Root
                      onSelectedItemChange={handleSelectChange}
                      selectedItem={selectedTags}
                      items={listAll.data?.map(item => ({
                        id: item.id,
                        value: item.name,
                        color: item.color,
                      }))}
                    >
                      <div className='relative'>
                        <Select.Button
                          className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                          hasError={'tags' in errors}
                        >
                          {({ selectedItem, isOpen, placeholder }) => (
                            <>
                              <div className='flex w-full items-center gap-2 truncate'>
                                <p className='cm-select-text-button'>
                                  {selectedItem.length > 0 ? selectedItem.map(item => item.value).join(', ') : placeholder}
                                </p>
                              </div>
                              {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                            </>
                          )}
                        </Select.Button>
                        <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                          {({ highlightedIndex, getItemProps, items }) =>
                            items.map((item, index) => (
                              <li
                                className='cm-select-item truncate py-2 pl-5 pr-4'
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
                            ))
                          }
                        </Select.List>
                      </div>
                    </Select.Root>
                    <div className='flex gap-2 flex-wrap'>
                      {selectedTags.map(tag => (
                        <Chip
                          key={tag.id}
                          badgeColor={`#${tag.color}`}
                          onDelete={() => removeSelectedTag(tag.id)}
                          size="small"
                        >
                          {tag.value}
                        </Chip>
                      ))}
                    </div>
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div>
          </div>
          <div className='flex flex-col gap-4 w-full items-center mt-auto'>
            <Button type='submit' variant='solid' size='large' disabled={!check}>{t('add')}</Button>
            <button type='button' className='text-primary-800 font-manrope text-[13px]' onClick={handleClose}>
              {t('cancel')}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
