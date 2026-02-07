'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'

import { globalActions, globalStore } from '@/store'
import { Button, Input, Label, Modal } from '@clickmax/ui'
import { MemberAreaUserSchema } from '@/schemas/membersArea'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useParams } from 'next/navigation'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useEffect } from 'react'
import { useTranslations } from 'next-intl'

export default function EditUserModal () {
  const { modal: { id }, membersArea: { membersHistory } } = useSnapshot(globalStore)
  const { membersAreaId, clientId } = useParams()
  const { handleSubmit, register, reset, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(MemberAreaUserSchema),
    mode: 'all',
  })
  const t = useTranslations('UsersHistory.EditUserModal')
  const modalIsOpen = id === Modals.MEMBERS_AREA_EDIT_USER

  const handleClose = () => {
    globalActions.modal.close()
  }

  useEffect(() => {
    membersAreaActions.getMembersHistory(membersAreaId, clientId)
  }, [])

  useEffect(() => {
    if (membersHistory?.data) {
      setValue('name', membersHistory?.data?.firstName)
      setValue('lastName', membersHistory?.data?.lastName)
      setValue('email', membersHistory?.data?.email)
      setValue('phone', membersHistory?.data?.phone)
      setValue('address', membersHistory?.data?.address)
    }
  }, [membersHistory?.data])

  const onSubmit = async (data) => {
    const body = {
      email: data.email,
      firstName: data.name,
      lastName: data.lastName,
      phone: data.phone,
      address: data.address,
      memberAreaId: membersAreaId,
      id: membersHistory?.data?.id,
    }

    const response = await membersAreaActions.editMember(clientId, body)

    if (response.error) {
      globalActions.toast.open({
        title: t('error'),
        description: t('errorDescription'),
        type: 'error',
      })
      return
    }

    globalActions.toast.open({
      title: t('success'),
      description: t('successDescription'),
      type: 'success',
    })

    handleClose()
    reset()
  }

  return (
    <Modal.Root open={modalIsOpen} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => globalActions.modal.close()} />
        <Modal.Content className='flex gap-2 px-10 w-full max-w-[400px]'>
          <div className='flex gap-8 w-full justify-center flex-col'>
            <Modal.Title className='text-[22px] text-black-base font-medium leading-[120%] -tracking-[0.48px]'>{t('title')}</Modal.Title>
            <p className='text-black-base text-sm whitespace-nowrap'>{t('subtitle')}</p>
          </div>
          <form className='flex flex-col gap-4 w-full' onSubmit={handleSubmit(onSubmit)}>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='name' className='text-sm'>{t('name')}</Label>
              <Input.Field {...register('name')} id='name' error={'name' in errors} />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='lastName' className='text-sm'>{t('lastName')}</Label>
              <Input.Field {...register('lastName')} id='lastName' error={'lastName' in errors} />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='email' className='text-sm'>{t('email')}</Label>
              <Input.Field {...register('email')} id='email' error={'email' in errors} />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='phone' className='text-sm'>{t('phone')}</Label>
              <Input.Field {...register('phone')} id='phone' error={'phone' in errors} />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='address' className='text-sm'>{t('address')}</Label>
              <Input.Field {...register('address')} id='address' error={'address' in errors} />
            </div>
            <div className='flex gap-4 justify-center pt-5'>
              <Button className='min-w-[160px] h-[48px]' type='submit'>{t('confirm')}</Button>
              <Button variant='outlined' className='min-w-[160px] h-[48px]' onClick={handleClose}>{t('cancel')}</Button>
            </div>
          </form>

        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
