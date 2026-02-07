'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Icons, Input, Label, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useEffect, useState } from 'react'
import { membershipPlatforms as membershipPlatformsConf } from '@clickmax/config'
import { parseArrayToKeyAndValue } from '@/utils/parsers'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProductSchema } from '@/schemas'
import { getMessageById } from '@/query'
import { useSnapshot } from 'valtio'
import { useErrors } from '@/hooks'

export default function MembersAreaContent ({ handleClose }) {
  const t = useTranslations('EditProduct.FilesDrawer')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { productId } = useParams()

  const {
    drawer: { info },
    product: { showOffer, createDeliverable2xx }
  } = useSnapshot(globalStore)

  const membershipPlatforms = parseArrayToKeyAndValue(Object.entries(membershipPlatformsConf))

  const [selectMemberArea, setSelectMemberArea] = useState()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.membersArea),
    mode: 'all',
    defaultValues: showOffer.data?.deliverables[0]?.membership
  })

  useEffect(() => {
    if (showOffer.data?.deliverables[0]?.membership.platform) {
      setSelectMemberArea(showOffer.data?.deliverables[0].membership.platform)
    }
  }, [showOffer.data?.deliverables])

  const onSubmit = handleSubmit(async (data) => {
    if (info?.isEdit) {
      const { isSuccess, error } = await globalActions.product.updateDeliverable({ id: info?.id, updateDeliverableBody: { offerId: productId, category: 'membership', membership: data } })
      if (isSuccess) {
        globalActions.toast.open({
          title: t('ToastUpload.title'),
          description: t('ToastUpload.description'),
          type: 'success',
        })
        handleClose()

        return
      }

      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
      return
    }

    const { isSuccess, error } = await globalActions.product.createDeliverable2xx({ createDeliverableBody: { offerId: productId, category: 'membership', membership: data } })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessageById(error?.code, error?.field) })
  })

  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full justify-between gap-5">
      <div className="flex flex-col justify-between relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('MembersArea.title')}</SheetTitle>
        </SheetHeader>
        <div className='w-full flex flex-col gap-4'>
          <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('MembersArea.platform')}</Label>
            <Select.Root
              onSelectedItemChange={({ selectedItem }) => { setSelectMemberArea(selectedItem.id); setValue('platform', selectedItem.value) }}
              items={membershipPlatforms.map(platform => ({ id: platform.key, value: platform.value }))}
              selectedItem={{ id: selectMemberArea, value: selectMemberArea }}
            >
              <div className='relative'>
                <Select.Button
                  className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                  placeholder={t('MembersArea.select')}
                  hasError={'platform' in errors}
                >
                  {({ selectedItem, isOpen, placeholder }) => (
                    <>
                      <div className='flex w-full items-center gap-2 truncate'>
                        <p className='cm-select-text-button'>
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => {
                      return (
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
                      )
                    })
                  }
                </Select.List>
              </div>
            </Select.Root>
          </div>
          <div className="w-full">
            <Label className='text-sm font-medium text-black-base' htmlFor="apiKey">{t('MembersArea.token')}</Label>
            <Input.Field
              id="apiKey"
              className="mt-4"
              placeholder={t('MembersArea.tokenPlaceholder')}
              error={'tokens.apiKey' in errors}
              {...register('tokens.apiKey')}
            />
          </div>
          <div className="w-full">
            <Label className='text-sm font-medium text-black-base' htmlFor="productId">{t('MembersArea.classId')}</Label>
            <Input.Field
              id="productId"
              className="mt-4"
              placeholder={t('MembersArea.classIdPlaceholder')}
              error={'productId' in errors}
              {...register('productId')}
            />
          </div>
          {
            selectMemberArea === 'AstronMembers' && (
              <>
                <div className="w-full">
                  <Label className='text-sm font-medium text-black-base' htmlFor="apiSecret">{t('MembersArea.password')}</Label>
                  <Input.Field
                    id="apiSecret"
                    className="mt-4"
                    placeholder={t('MembersArea.passwordPlaceholder')}
                    error={'tokens.apiSecret' in errors}
                    {...register('tokens.apiSecret')}
                  />
                </div>
                <div className="w-full">
                  <Label className='text-sm font-medium text-black-base' htmlFor="productId">{t('MembersArea.clubId')}</Label>
                  <Input.Field
                    id="productId"
                    className="mt-4"
                    placeholder={t('MembersArea.clubIdPlaceholder')}
                    error={'tokens.productId' in errors}
                    {...register('tokens.productId')}
                  />
                </div>
              </>
            )
          }
          <div className="w-full">
            <Label className='text-sm font-medium text-black-base' htmlFor="apiKey">{t('MembersArea.email')}</Label>
            <Input.Field
              id="email"
              type='email'
              className="mt-4"
              placeholder={t('MembersArea.emailPlaceholder')}
              error={'adminAccess.email' in errors}
              {...register('adminAccess.email')}
            />
          </div>
          <div className="w-full">
            <Label className='text-sm font-medium text-black-base' htmlFor="apiKey">{t('MembersArea.link')}</Label>
            <Input.Field
              id="link"
              type='url'
              className="mt-4"
              placeholder={t('MembersArea.linkPlaceholder')}
              error={'adminAccess.link' in errors}
              {...register('adminAccess.link')}
            />
          </div>
          <div className="w-full">
            <Label className='text-sm font-medium text-black-base' htmlFor="apiKey">{t('MembersArea.passwordAdmin')}</Label>
            <Input.Field
              id="passwordAdmin"
              type='password'
              className="mt-4"
              placeholder={t('MembersArea.passwordAdminPlaceholder')}
              error={'adminAccess.password' in errors}
              {...register('adminAccess.password')}
            />
          </div>
        </div>
      </div>
      <SheetFooter
        className={cn(
          'sm:flex-col sm:items-center sm:justify-center gap-4'
        )}
      >
        <Button type="submit" disabled={createDeliverable2xx.isLoading} isLoading={createDeliverable2xx.isLoading} className="min-w-[286px] py-4 px-6" >
          {t('save')}
        </Button>
        <Button
          type="button"
          variant='outlined'
          onClick={handleClose}
          className="min-w-[286px] ring-0 text-primary-800"
        >
          {t('close')}
        </Button>
      </SheetFooter>
    </form>
  )
}
