'use client'

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers, Modals } from '@/constants'
import funnelTypes from '@clickmax/config/funnelTypes'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, ErrorField, Icons, Input, Label, Select, TextArea } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/utils/classnames'
import { useParams, useRouter } from 'next/navigation'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { FunnelSchema } from '@/schemas'
import { Tooltip, Icons as Icon, Switch } from '@/components/atoms'
import { useEffect, useState } from 'react'
import { formatPath } from '@/utils/formatters'

const FunnelCategorys = [
  'basic',
  'premium'
]

export default function CreateFunnelDrawer () {
  const { projectSlug, templateId } = useParams()
  const router = useRouter()

  const {
    user,
    filter,
    modal: { id, info },
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.create),
    mode: 'all',
    defaultValues: {
      active: true,
    }
  })

  const statusChecked = watch('active')

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const [selectedDomainItem, setSelectedDomainItem] = useState()

  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const templateFunnelsT = useTranslations('TemplateFunnels')
  const funnelTypesT = useTranslations('FunnelTypes')
  const t = useTranslations('CreateFunnel.Data')
  const t2 = useTranslations('SchemaErrors')

  const handleClose = () => {
    modalActions.close()
    reset()
  }

  const onSubmit = handleSubmit(async (data) => {
    if (user.profile?.template && !data.type) {
      setError('type', { message: t('error') })
      return
    }

    const { isSuccess, response, error } = await globalActions.funnel.create({
      projectSlug,
      templateId,
      packId: info,
      ...data,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/funnels/${response.path}/editor`)

      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Funnels', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })

    reset()
  })

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)

    setValue('path', inputPathFormatted)
  }

  useEffect(() => {
    ; (async () => {
      const { response } = await globalActions.filter.getDomains({
        projectSlug,
      })

      if (response.length === 1) {
        setValue('domainId', response[0].value)
      }
    })()
  }, [])

  return (
    <Sheet open={id === Drawers.CREATE_FUNNEL} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col px-8 py-6 gap-16'>
        <SheetHeader>
          <SheetTitle>
            {templateFunnelsT('Data.CreateFunnelDrawer.title')}
          </SheetTitle>
        </SheetHeader>

        <form
          className="w-full h-full flex flex-col items-center justify-between"
          onSubmit={onSubmit}
        >
          <div className='w-full flex flex-col gap-8 mb-16'>
            <div className='flex flex-col gap-4'>
              <Label htmlFor='name' className='font-medium' required>
                {templateFunnelsT('Data.CreateFunnelDrawer.nameInputLabel')}
              </Label>

              <Input.Field
                type='text'
                id='name'
                name='name'
                placeholder={templateFunnelsT('Data.CreateFunnelDrawer.nameInputPlaceholder')}
                error={'name' in errors}
                {...register('name', {
                  onChange: (e) => {
                    handleInputPathChange(e)
                    globalActions.funnel.setCreating()
                  }
                })}
              />
            </div>

            <div className='flex flex-col gap-4'>
              <Label htmlFor='description' className='font-medium'>
                {templateFunnelsT('Data.CreateFunnelDrawer.descriptionInputLabel')}
              </Label>

              <TextArea
                id='description'
                name='description'
                placeholder={templateFunnelsT('Data.CreateFunnelDrawer.descriptionInputPlaceholder')}
                onValueChange={(value) => {
                  setValue('description', value)
                  globalActions.page.setCreating()
                }}
              />
            </div>

            {user.profile?.template && (
              <>
                <div className='w-full'>
                  <Label className='font-medium'>
                    {templateFunnelsT('Data.CreateFunnelDrawer.categoryLabel')}
                  </Label>

                  <Select.Root
                    items={FunnelCategorys.map(value => ({
                      name: funnelTypesT(value),
                      value,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('category', selectedItem.value)
                    }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('categoryPlaceholder')}
                        hasError={'category' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem
                                  ? selectedItem?.name
                                  : placeholder}
                              </p>
                              {
                                <Icons.ArrowDown
                                  width={16}
                                  height={16}
                                  className={cn(
                                    'stroke-subtitle',
                                    !isOpen
                                      ? 'rotate-0 transition-transform'
                                      : 'rotate-180 transition-transform'
                                  )}
                                />
                              }
                            </>
                          )
                        }}
                      </Select.Button>
                      <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                        {({ highlightedIndex, getItemProps, items }) => (
                          <>
                            {items.map((item, index) => (
                              <li
                                className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                                key={item.value}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
                                }
                                {...getItemProps({
                                  item: { id: item.name, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {item.name}
                                  </p>
                                </div>
                                {item.active && (
                                  <Icons.CheckCircle
                                    width={16}
                                    height={16}
                                    className="fill-primary-500"
                                  />
                                )}
                              </li>
                            ))}
                          </>
                        )}
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>
                <div className='w-full'>
                  <Label className='font-medium' required>
                    {templateFunnelsT('Data.CreateFunnelDrawer.typeLabel')}
                  </Label>

                  <Select.Root
                    items={Object.entries(funnelTypes).map(([key]) => ({
                      name: funnelTypesT(key),
                      value: key,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', selectedItem.value)
                    }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('typePlaceholder')}
                        hasError={'type' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem
                                  ? selectedItem?.name
                                  : placeholder}
                              </p>
                              {
                                <Icons.ArrowDown
                                  width={16}
                                  height={16}
                                  className={cn(
                                    'stroke-subtitle',
                                    !isOpen
                                      ? 'rotate-0 transition-transform'
                                      : 'rotate-180 transition-transform'
                                  )}
                                />
                              }
                            </>
                          )
                        }}
                      </Select.Button>
                      <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                        {({ highlightedIndex, getItemProps, items }) => (
                          <>
                            {items.map((item, index) => (
                              <li
                                className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                                key={item.value}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
                                }
                                {...getItemProps({
                                  item: { id: item.name, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {item.name}
                                  </p>
                                </div>
                                {item.active && (
                                  <Icons.CheckCircle
                                    width={16}
                                    height={16}
                                    className="fill-primary-500"
                                  />
                                )}
                              </li>
                            ))}
                          </>
                        )}
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>
              </>
            )}

            <div className='flex flex-col gap-4'>
              <Label className='font-medium' required>
                {templateFunnelsT('Data.CreateFunnelDrawer.funnelDomainSelectLabel')}
              </Label>

              <Select.Root
                items={filter.domains}
                onSelectedItemChange={({ selectedItem }) => {
                  if (!selectedItem) return
                  setValue('domainId', selectedItem.value)
                  const domain = filter.domains.filter(
                    domain => domain.value === selectedItem.value
                  )
                  setDomainName(domain[0].originalName)
                  globalActions.page.setCreating()
                  setSelectedDomainItem(selectedItem)
                }}
                selectedItem={selectedDomainItem}
              >
                <div className="relative menu-scroll w-full">
                  <Select.Button
                    placeholder={templateFunnelsT('Data.CreateFunnelDrawer.funnelDomainSelectPlaceholder')}
                    hasError={'domainId' in errors}
                    className={cn(
                      'border rounded-full border-[#B7C2D2] h-[48px] mb-[6px] text-sm p-6 flex items-center gap-4'
                    )}
                  >
                    {({ isOpen, selectedItem, placeholder }) => {
                      return (
                        <>
                          <p className="text-sm font-medium">
                            {selectedItem
                              ? selectedItem?.name
                              : placeholder}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-subtitle',
                                !isOpen
                                  ? 'rotate-0 transition-transform'
                                  : 'rotate-180 transition-transform'
                              )}
                            />
                          }
                        </>
                      )
                    }}
                  </Select.Button>

                  <Select.List className="bg-white border rounded-3xl max-h-[250px] p-0">
                    {({ highlightedIndex, getItemProps, items }) => (
                      <>
                        {items.map((item, index) => (
                          <li
                            className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                            key={item.value}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.name, value: item.value },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="text-heading text-sm font-semibold">
                                {item.name}
                              </p>
                            </div>
                            {item.active && (
                              <Icons.CheckCircle
                                width={16}
                                height={16}
                                className="fill-primary-500"
                              />
                            )}
                          </li>
                        ))}
                      </>
                    )}
                  </Select.List>
                </div>
              </Select.Root>
            </div>

            <div className="flex flex-col gap-4">
              <Label htmlFor="url" className="font-medium" required>
                URL
              </Label>

              <p
                className='text-xs font-medium text-gray-500'
              >
                {templateFunnelsT('Data.CreateFunnelDrawer.funnelURLDescription')}
              </p>

              <div className="flex shadow-sm">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white">
                  <Icon.BarTab />
                </Input.Adornment>

                <Input.Field
                  {...register('path')}
                  error={'path' in errors}
                  className="rounded-l-none shadow-none"
                  placeholder='PRL'
                  id="url"
                  onChange={(e) => {
                    globalActions.page.setCreating()
                    setUrl(e.target.value)
                  }}
                />
              </div>

              {errors.path?.message && (
                <ErrorField className="mt-0">
                  {t2(errors.path?.message)}
                </ErrorField>
              )}
            </div>

            {domainName && url && (
              <div className="w-full">
                <div className="relative flex items-center justify-between w-full p-6 shadow-none bg-gray-100 rounded-full">
                  <div className="flex gap-1 justify-between text-primary-500 text-sm font-medium tracking-tighter w-full">
                    <p id="linkUrl" className='truncate'>
                      https://{domainName}/{url}
                    </p>

                    <Tooltip
                      message="Copiado"
                      side="bottom"
                      open={openTooltip[0]}
                    >
                      <Icons.Copy
                        width={24}
                        height={24}
                        className="stroke-primary-max cursor-pointer"
                        onClick={() =>
                          handleTooltipCopy(`https://${domainName}/${url}`)
                        }
                      />
                    </Tooltip>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Label className='font-medium'>
                {templateFunnelsT('Data.CreateFunnelDrawer.funnelStatusLabel')}
              </Label>

              <div className='flex gap-2 items-center'>
                <Switch
                  enabled={statusChecked}
                  onChange={(value) => {
                    setValue('active', value)
                    globalActions.funnel.setCreating()
                  }}
                />

                <div>
                  <p className='text-sm font-medium text-heading'>
                    {statusChecked
                      ? templateFunnelsT('Data.CreateFunnelDrawer.funnelStatusOn')
                      : templateFunnelsT('Data.CreateFunnelDrawer.funnelStatusOff')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <SheetFooter
            className={cn(
              'sm:flex-col sm:items-center sm:justify-center pt-[46px] pb-5 gap-4 p-[10x]'
            )}
          >
            <Button type='submit' className="min-w-[286px]">
              {templateFunnelsT('Data.CreateFunnelDrawer.createButton')}
            </Button>

            <Button type='button' variant='outlined' className="min-w-[286px] border-none" onClick={handleClose}>
              {templateFunnelsT('Data.CreateFunnelDrawer.cancelButton')}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
