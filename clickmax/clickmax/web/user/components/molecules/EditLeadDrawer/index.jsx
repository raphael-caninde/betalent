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
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import LeadSchema from '@/schemas/lead'
import { Label, Input, Button, ErrorField } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/atoms'
import { useErrors } from '@/hooks'
import { InputPhone } from '@/components/atoms/InputPhone'

export default function EditContactDrawer () {
  const t = useTranslations('Leads.Body.EditContact')
  const [terms, setTerms] = useState(false)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    register,
    watch,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LeadSchema.edit),
    mode: 'onSubmit',
  })

  const {
    modal: { id, info },
    leads: { show: leadData },
  } = useSnapshot(globalStore)

  const leadId = info?.id

  useEffect(() => {
    if (!leadId) {
      setTerms(false)
    }
  }, [leadId])

  useEffect(() => {
    leadsActions.show(leadId)
  }, [])

  useEffect(() => {
    if (!leadData?.data) return

    const { name, email, telephone } = leadData.data

    name && setValue('name', name)
    email && setValue('email', email)
    telephone && setValue('telephone', `+${telephone}`)
  }, [leadData])

  const handleClose = () => {
    modalActions.close()
    setTerms(false)
  }

  const onSubmit = handleSubmit(async (data) => {
    const newData = { ...data, id: leadId, }

    const { isSuccess, error } = await leadsActions.edit(newData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      globalActions.leads.show(leadId)
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  return (
    <Sheet open={id === Drawers.EDIT_CONTACT} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col h-full'>
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col h-full'>
          <div className='flex flex-col gap-8 mt-10 h-full'>
            <div className='flex flex-col'>
              <Label htmlFor='name' className='font-medium mb-4'>{t('name')}</Label>
              <Input.Field
                {...register('name')}
                id='name'
                placeholder={t('name')}
                error={'name' in errors}
                textError={errors.name && t(errors.name.message)}
              />
            </div>
            <div className='flex flex-col'>
              <Label htmlFor='email' className='font-medium mb-4'>{t('email')}</Label>
              <Input.Field
                {...register('email')}
                id='email'
                type='email'
                placeholder={t('email')}
                error={'email' in errors}
                textError={errors.email && t(errors.email.message)}
              />
            </div>
            <div className='flex flex-col'>
              <Label htmlFor='telephone' className='font-medium mb-4'>{t('telephone')}</Label>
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
                checked={terms}
                onCheckedChange={setTerms}
              />
            </div>
          </div>
          <div className='flex flex-col gap-4 w-full items-center mt-auto'>
            <Button type='submit' variant='solid' size='large' disabled={!terms}>{t('edit')}</Button>
            <button type='button' className='text-primary-800 font-manrope text-[13px]' onClick={handleClose}>
              {t('cancel')}
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
