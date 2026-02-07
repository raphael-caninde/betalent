import type { UpdateDeliverableBodyAllOfTwoAnyOfSixEvent } from '@clickmax/products-sdk'
import { Button, Icons, Input, Label, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import ProductSchema from '@/schemas/product'
import {
  useCreateDeliverableMutation,
  useUpdateDeliverableMutation,
} from '@/services/products/use-products-mutation'
import { useProductQuery } from '@/services/products/use-products-query'
import { SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { formatDataISO } from '@/utils/format-data-iso'

const hours = Array.from({ length: 24 }, (_, i) => {
  const hour = `${String(i).padStart(2, '0')}:00`
  return { label: hour, value: hour }
})

export default function EventContent({
  handleClose,
  id,
  isEdit,
}: {
  handleClose: () => void
  id?: string
  isEdit?: boolean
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

  const [startDate, setInitialDate] = useState<string>()
  const [endDate, setFinalDate] = useState<string>()
  const [startTime, setStartTime] = useState<{
    id: string
    value: string
  }>()
  const [endTime, setEndTime] = useState<{
    id: string
    value: string
  }>()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.event),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    if (isEdit && id) {
      await updateDeliverable(
        {
          id,
          updateDeliverableBody: {
            offerId: productId,
            category: 'event',
            event: data as UpdateDeliverableBodyAllOfTwoAnyOfSixEvent,
            url: data.urlOnlineEvents,
          },
        },
        {
          onSuccess() {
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
          category: 'event',
          event: data as UpdateDeliverableBodyAllOfTwoAnyOfSixEvent,
          url: data.urlOnlineEvents,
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

  useEffect(() => {
    if (showOffer?.deliverables?.[0]?.event) {
      setInitialDate(formatDataISO(showOffer?.deliverables[0].event.startDate))
      setFinalDate(formatDataISO(showOffer?.deliverables[0].event.endDate))
      setStartTime({
        id: showOffer?.deliverables[0].event.startTime,
        value: showOffer?.deliverables[0].event.startTime,
      })
      setEndTime({
        id: showOffer?.deliverables[0].event.endTime,
        value: showOffer?.deliverables[0].event.endTime,
      })

      setValue('startDate', showOffer?.deliverables[0].event.startDate)
      setValue('endDate', showOffer?.deliverables[0].event.endDate)
      setValue('startTime', showOffer?.deliverables[0].event.startTime)
      setValue('endTime', showOffer?.deliverables[0].event.endTime)
      setValue('urlOnlineEvents', showOffer?.deliverables[0].url)
    }
  }, [showOffer?.deliverables])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit()
      }}
      className="flex h-full flex-col justify-between"
    >
      <div className="relative flex flex-col justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.OnlineEvents.title}</SheetTitle>
        </SheetHeader>

        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full justify-between gap-2">
            <div className="flex w-full flex-wrap gap-4">
              <Label className="font-medium text-black-base text-sm">
                {t.OnlineEvents.startDate}
              </Label>
              <Input.Pattern
                type="text"
                placeholder="DD / MM / AAAA"
                format="##/##/####"
                size="medium"
                value={startDate}
                error={'startDate' in errors}
                onChange={(event) => {
                  const [day, month, year] = event.target.value.split('/').map(Number)
                  if (day && month && year) {
                    const dateObject = new Date(year, month - 1, day)
                    const isoDate = dateObject.toISOString()
                    setInitialDate(event.target.value)
                    setValue('startDate', isoDate)
                  }
                }}
              />
            </div>

            <div className="flex w-full flex-col gap-4">
              <Label className="font-medium text-black-base text-sm">{t.OnlineEvents.hours}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setStartTime({
                      id: String(selectedItem.id),
                      value: String(selectedItem.id),
                    })
                    setValue('startTime', selectedItem.value)
                  }
                }}
                items={hours.map((time) => ({
                  id: time.value,
                  value: time.label,
                }))}
                selectedItem={startTime}
              >
                <div className="relative">
                  <Select.Button
                    className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                    placeholder={t.OnlineEvents.select}
                    hasError={'startTime' in errors}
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
          </div>

          <div className="flex w-full justify-between gap-2">
            <div className="flex w-full flex-wrap gap-4">
              <Label className="font-medium text-black-base text-sm">
                {t.OnlineEvents.endDate}
              </Label>
              <Input.Pattern
                type="text"
                placeholder="DD / MM / AAAA"
                format="##/##/####"
                size="medium"
                value={endDate}
                error={'endDate' in errors}
                onChange={(event) => {
                  const [day, month, year] = event.target.value.split('/').map(Number)
                  if (day !== undefined && month !== undefined && year !== undefined) {
                    const dateObject = new Date(year, month - 1, day)
                    const isoDate = dateObject.toISOString()

                    setFinalDate(event.target.value)
                    setValue('endDate', isoDate)
                  }
                }}
              />
            </div>

            <div className="flex w-full flex-col gap-4">
              <Label className="font-medium text-black-base text-sm">{t.OnlineEvents.hours}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setEndTime({
                      id: String(selectedItem.id),
                      value: String(selectedItem.id),
                    })
                    setValue('endTime', selectedItem.value)
                  }
                }}
                items={hours.map((time) => ({
                  id: time.value,
                  value: time.label,
                }))}
                selectedItem={endTime}
              >
                <div className="relative">
                  <Select.Button
                    className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                    placeholder={t.OnlineEvents.select}
                    hasError={'endTime' in errors}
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
          </div>

          <div className="flex w-full items-center justify-center rounded-2xl bg-[#F8F9FA] px-8 py-4">
            <div className="flex w-full flex-col gap-4">
              <Label className="font-medium text-black-base text-sm">{t.OnlineEvents.url}</Label>
              <Input.Field
                type="url"
                {...register('urlOnlineEvents')}
                error={'urlOnlineEvents' in errors}
                placeholder={t.OnlineEvents.urlPlaceholder}
              />
            </div>
          </div>
        </div>
      </div>
      {
        <SheetFooter className="gap-4 sm:flex-col sm:items-center sm:justify-center">
          <Button
            type="submit"
            className="min-w-[286px] px-6 py-4"
            disabled={isPendingCreateDeliverable}
            isLoading={isPendingCreateDeliverable}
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
      }
    </form>
  )
}
