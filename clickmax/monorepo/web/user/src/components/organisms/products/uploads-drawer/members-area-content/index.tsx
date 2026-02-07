import { Button, Icons, Input, Label, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import membershipPlatforms from '@/constants/membership-platforms'
import useRouterHook from '@/hook/use-router'
import ProductSchema from '@/schemas/product'
import {
  useCreateDeliverableMutation,
  useUpdateDeliverableMutation,
} from '@/services/products/use-products-mutation'
import { useProductQuery } from '@/services/products/use-products-query'
import { SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { parseArrayToKeyAndValue } from '@/utils/parsers'

export default function MembersAreaContent({
  handleClose,
  id,
  isEdit,
}: {
  handleClose: () => void
  id?: string
  isEdit: boolean
}) {
  const { t: translations } = useTranslation()
  const t = translations('EditProduct.FilesDrawer', {
    returnObjects: true,
  })

  const { productId } = useRouterHook()

  const { data: showOffer } = useProductQuery({ id: productId })

  const { mutateAsync: updateDeliverable } = useUpdateDeliverableMutation()
  const { mutateAsync: createDeliverable, isPending: isPendingCreateDeliverable } =
    useCreateDeliverableMutation()

  const membershipPlatformsConfig = parseArrayToKeyAndValue(Object.entries(membershipPlatforms))

  const [selectMemberArea, setSelectMemberArea] = useState<string>()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.membersArea),
    mode: 'all',
    defaultValues: showOffer?.deliverables?.[0]?.membership || {},
  })

  useEffect(() => {
    if (showOffer?.deliverables?.[0]?.membership?.platform) {
      setSelectMemberArea(showOffer?.deliverables[0].membership.platform)
    }
  }, [showOffer?.deliverables])

  const onSubmit = handleSubmit(async (data) => {
    if (isEdit && id) {
      await updateDeliverable(
        {
          id,
          updateDeliverableBody: {
            offerId: productId,
            category: 'membership',
            membership: data,
          },
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.ToastUpload.title,
              description: t.ToastUpload.description,
            })
            handleClose()
          },
        },
      )
      return
    }

    await createDeliverable(
      {
        createDeliverableBody: {
          offerId: productId,
          category: 'membership',
          membership: data,
        },
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.ToastUpload.title,
            description: t.ToastUpload.description,
          })
          handleClose()
        },
      },
    )
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="flex h-full flex-col justify-between gap-5"
    >
      <div className="relative flex flex-col justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.MembersArea.title}</SheetTitle>
        </SheetHeader>
        <div className="flex w-full flex-col gap-4">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-black-base text-sm">{t.MembersArea.platform}</Label>
            <Select.Root
              onSelectedItemChange={({ selectedItem }) => {
                if (selectedItem) {
                  setSelectMemberArea(selectedItem.id as string)
                  setValue('platform', selectedItem.value)
                }
              }}
              items={membershipPlatformsConfig.map((platform) => ({
                id: platform.key,
                value: platform.value,
              }))}
              selectedItem={
                selectMemberArea ? { id: selectMemberArea, value: selectMemberArea } : undefined
              }
            >
              <div className="relative">
                <Select.Button
                  className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                  placeholder={t.MembersArea.select}
                  hasError={'platform' in errors}
                >
                  {({ selectedItem, isOpen, placeholder }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => {
                      return (
                        <li
                          className="cm-select-item truncate py-2 pr-4 pl-5"
                          value={item.value}
                          key={item.id}
                          data-state={highlightedIndex === index ? 'selected' : 'unselected'}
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
            <Label htmlFor="apiKey" className="font-medium text-black-base text-sm">
              {t.MembersArea.token}
            </Label>
            <Input.Field
              id="apiKey"
              className="mt-4"
              placeholder={t.MembersArea.tokenPlaceholder}
              error={'tokens.apiKey' in errors}
              {...register('tokens.apiKey')}
            />
          </div>
          <div className="w-full">
            <Label htmlFor="productId" className="font-medium text-black-base text-sm">
              {selectMemberArea === 'AstronMembers' ? t.MembersArea.clubId : t.MembersArea.classId}
            </Label>
            <Input.Field
              id="productId"
              className="mt-4"
              placeholder={
                selectMemberArea === 'AstronMembers'
                  ? t.MembersArea.clubIdPlaceholder
                  : t.MembersArea.classIdPlaceholder
              }
              error={'productId' in errors}
              {...register('productId')}
            />
          </div>
          {selectMemberArea === 'AstronMembers' && (
            <div className="w-full">
              <Label htmlFor="apiSecret" className="font-medium text-black-base text-sm">
                {t.MembersArea.password}
              </Label>
              <Input.Field
                id="apiSecret"
                className="mt-4"
                placeholder={t.MembersArea.passwordPlaceholder}
                error={'tokens.apiSecret' in errors}
                {...register('tokens.apiSecret')}
              />
            </div>
          )}
          <div className="w-full">
            <Label htmlFor="adminEmail" className="font-medium text-black-base text-sm">
              {t.MembersArea.email}
            </Label>
            <Input.Field
              id="adminEmail"
              type="email"
              className="mt-4"
              placeholder={t.MembersArea.emailPlaceholder}
              error={'adminAccess.email' in errors}
              {...register('adminAccess.email')}
            />
          </div>
          <div className="w-full">
            <Label htmlFor="link" className="font-medium text-black-base text-sm">
              {t.MembersArea.link}
            </Label>
            <Input.Field
              id="link"
              type="url"
              className="mt-4"
              placeholder={t.MembersArea.linkPlaceholder}
              error={'adminAccess.link' in errors}
              {...register('adminAccess.link')}
            />
          </div>
          <div className="w-full">
            <Label htmlFor="passwordAdmin" className="font-medium text-black-base text-sm">
              {t.MembersArea.passwordAdmin}
            </Label>
            <Input.Field
              id="passwordAdmin"
              type="password"
              className="mt-4"
              placeholder={t.MembersArea.passwordAdminPlaceholder}
              error={'adminAccess.password' in errors}
              {...register('adminAccess.password')}
            />
          </div>
        </div>
      </div>
      <SheetFooter className="gap-4 sm:flex-col sm:items-center sm:justify-center">
        <Button
          type="submit"
          disabled={isPendingCreateDeliverable}
          isLoading={isPendingCreateDeliverable}
          className="min-w-[286px] px-6 py-4"
        >
          {t.save}
        </Button>
        <Button
          type="button"
          variant="outlined"
          onClick={handleClose}
          className="min-w-[286px] text-primary-800 ring-0"
        >
          {t.close}
        </Button>
      </SheetFooter>
    </form>
  )
}
