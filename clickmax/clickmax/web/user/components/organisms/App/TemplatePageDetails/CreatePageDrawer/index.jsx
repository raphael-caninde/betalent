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
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, ErrorField, Icons, Input, Label, Select, TextArea } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/utils/classnames'
import { useParams, useRouter } from 'next/navigation'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { PageSchema } from '@/schemas'
import { Tooltip, Icons as Icon } from '@/components/atoms'
import { useEffect, useState } from 'react'
import { pageTypes } from '@clickmax/config'
import { formatPath } from '@/utils/formatters'

export default function CreatePageDrawer () {
  const errorMessages = useTranslations('Error')
  const templatePagesT = useTranslations('TemplatePages')
  const t = useTranslations('CreatePage')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('SchemaErrors')
  const { projectSlug, templateId } = useParams()
  const router = useRouter()

  const { getMessage } = useErrors(errorMessages)

  const {
    funnelEditor,
    filter,
    modal: { id },
    page: { create },
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    clearErrors,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.create),
    mode: 'all',
  })

  const handleClose = () => {
    modalActions.close()
  }

  const onSubmit = handleSubmit(async (data) => {
    const {
      isSuccess: pageSuccessfullyCreated,
      error,
      response,
    } = await globalActions.page.create({ projectSlug, templateId, ...data })

    if (pageSuccessfullyCreated) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/pages/${response?.slug}/editor`)

      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Pages', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const [selectedDomainItem, setSelectedDomainItem] = useState()
  const selectedTemplate = funnelEditor.createPage.selectedTemplate || {}
  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
    setUrl(inputPathFormatted)
  }

  useEffect(() => {
    (async () => {
      const { response } = await globalActions.filter.getDomains({
        projectSlug,
      })

      if (response.length === 1) {
        setValue('domainId', response[0].value)
        setDomainName(response[0].originalName)
        setSelectedDomainItem(response[0])
      }
    })()

    setValue('editorVersion', selectedTemplate.editorVersion || 'v2')
  }, [])

  useEffect(() => {
    if (selectedTemplate.id && selectedTemplate.id !== 'blank') {
      setValue('templateId', selectedTemplate.id)
      setValue('type', selectedTemplate.type)
    }
  }, [selectedTemplate])

  return (
    <Sheet open={id === Drawers.CREATE_PAGE} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col justify-between px-8 py-6 gap-16'>
        <div>
          <SheetHeader className="pb-8">
            <SheetTitle>
              {templatePagesT('Data.CreatePageDrawer.title')}
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={onSubmit} className="w-full h-full flex flex-col items-center justify-between">
            <div className='w-full flex flex-col gap-8'>
              <div className='flex flex-col gap-2'>
                <Label htmlFor='name' className='font-medium' required>
                  {templatePagesT('Data.CreatePageDrawer.nameInputLabel')}
                </Label>

                <Input.Field
                  type='text'
                  id='name'
                  name='name'
                  placeholder={templatePagesT('Data.CreatePageDrawer.nameInputPlaceholder')}
                  {...register('name', {
                    onChange: (e) => {
                      handleInputPathChange(e)
                    }
                  })}
                />
              </div>

              <div className='flex flex-col gap-2'>
                <Label htmlFor='name' className='font-medium'>
                  {templatePagesT('Data.CreatePageDrawer.descriptionInputLabel')}
                </Label>

                <TextArea
                  placeholder={templatePagesT('Data.CreatePageDrawer.descriptionInputPlaceholder')}
                  onValueChange={(value) => {
                    setValue('description', value)
                    globalActions.page.setCreating()
                  }}
                />
              </div>

              <div className="w-full">
                  <Label
                    htmlFor="type"
                    className="text-sm font-medium"
                    required
                  >
                    {templatePagesT('Data.CreatePageDrawer.pageTypeSelectLabel')}
                  </Label>

                  <Select.Root
                    items={Object.entries(pageTypes).map(([key, value]) => ({
                      name: t2(key),
                      value,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', selectedItem.value)
                      clearErrors('configs.formRedirectUrl')
                      setValue('configs.formRedirectUrl', '')
                      globalActions.page.setCreating()
                    }}
                    initialSelectedItem={
                      selectedTemplate.type
                        ? Object.entries(pageTypes)
                          .map(([key, value]) => ({
                            name: t2(key),
                            value,
                          }))
                          .find(
                            item => item.value === selectedTemplate.type
                          )
                        : null
                    }
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={templatePagesT('Data.CreatePageDrawer.pageTypeSelectPlaceholder')}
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

              <div className='flex flex-col gap-2'>
                <Label
                  htmlFor='name'
                  className='font-medium'
                >
                  {templatePagesT('Data.CreatePageDrawer.pageDomainSelectLabel')}
                </Label>

                <Select.Root
                  items={filter.domains}
                  onSelectedItemChange={({ selectedItem }) => {
                    if (!selectedItem) return

                    setValue('domainId', selectedItem.value)
                    setDomainName(selectedItem.originalName)
                    setSelectedDomainItem(selectedItem)

                    globalActions.page.setCreating()
                  }}
                  selectedItem={selectedDomainItem}
                >
                  <div className="relative menu-scroll w-full">
                    <Select.Button
                      placeholder={templatePagesT('Data.CreatePageDrawer.pageDomainSelectPlaceholder')}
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

                {filter.domains?.length === 0 && (
                  <span className="flex gap-1 pt-1">
                    <p>
                      {t('Data.domainInfo')}
                    </p>
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="url" className="font-medium" required>
                  {t('Data.url')}
                </Label>

                <p className='text-xs font-medium text-gray-500'>
                  {templatePagesT('Data.CreatePageDrawer.pageURLDescription')}
                </p>

                <div className="flex shadow-sm">
                  <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white">
                    <Icon.BarTab />
                  </Input.Adornment>

                  <Input.Field
                    {...register('slug')}
                    error={'slug' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={t('Data.urlPlaceholder')}
                    id="url"
                    onChange={(e) => {
                      globalActions.page.setCreating()
                      setUrl(e.target.value)
                    }}
                  />
                </div>
                {errors.slug?.message && (
                  <ErrorField className="mt-0">
                    {t3(errors.slug?.message)}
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
            </div>

            <SheetFooter
              className={cn(
                'sm:flex-col sm:items-center sm:justify-center pt-[46px] gap-4 p-[10x]'
              )}
            >
              <Button type='submit' disabled={create.isLoading} className="min-w-[286px]" >
                {templatePagesT('Data.CreatePageDrawer.createButton')}
              </Button>

              <Button type='button' variant='outlined' className="min-w-[286px] border-none" onClick={handleClose}>
                {templatePagesT('Data.CreatePageDrawer.cancelButton')}
              </Button>
            </SheetFooter>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
