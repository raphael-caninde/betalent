import { Button, Input, Label, Select, TextArea } from '@clickmax/ui'
import { pageTypes } from '@clickmax/ui-config'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import PageSchema from '@/schemas/page'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import { useCreatePageMutation } from '@/services/pages/use-pages-mutation'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { formatPath } from '@/utils/formatters'

interface CreatePageDrawerProps {
  templateId: string
}

export const CreatePageDrawer = NiceModal.create(({ templateId }: CreatePageDrawerProps) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('CreatePage', {
    returnObjects: true,
  })
  const t2 = translations('PageTypes', {
    returnObjects: true,
  })
  const templatePagesT = translations('TemplatePages', {
    returnObjects: true,
  })

  const { orgSlug, projectSlug, projectId } = useRouterHook()

  const { data: allDomains } = useDomainListQuery({
    projectId,
  })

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

  const { mutateAsync: createTemplate, isPending: isPendingCreateTemplate } =
    useCreatePageMutation()

  const navigate = useNavigate()

  const onSubmit = handleSubmit(async (data) => {
    await createTemplate(
      {
        projectSlug,
        templateId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        type: data.type,
        domainId: data.domainId,
        editorVersion: 'v2',
      },
      {
        onSuccess: (res) => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          close()
          void navigate({
            to: `/${orgSlug}/creator/pages/${projectSlug}/${res?.slug}/editor`,
          })

          return
        },
      },
    )
  })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const [selectedDomainItem, setSelectedDomainItem] = useState<{
    id: string | number
    value: string
  } | null>(null)
  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')

  const handleInputPathChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
    setUrl(inputPathFormatted)
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        side="right"
        className="flex flex-col justify-between gap-16 px-8 py-6 sm:max-w-[470px]"
      >
        <div>
          <SheetHeader className="pb-8">
            <SheetTitle>{templatePagesT.Data.CreatePageDrawer.title}</SheetTitle>
          </SheetHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmit(e)
            }}
            className="flex h-full w-full flex-col items-center justify-between"
          >
            <div className="flex w-full flex-col gap-8">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-medium" required>
                  {templatePagesT.Data.CreatePageDrawer.nameInputLabel}
                </Label>

                <Input.Field
                  type="text"
                  id="name"
                  placeholder={templatePagesT.Data.CreatePageDrawer.nameInputPlaceholder}
                  {...register('name', {
                    onChange: (e) => {
                      handleInputPathChange(e)
                    },
                  })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-medium">
                  {templatePagesT.Data.CreatePageDrawer.descriptionInputLabel}
                </Label>

                <TextArea
                  placeholder={templatePagesT.Data.CreatePageDrawer.descriptionInputPlaceholder}
                  onValueChange={(value) => {
                    setValue('description', value)
                  }}
                />
              </div>

              <div className="w-full">
                <Label htmlFor="type" className="font-medium text-sm" required>
                  {templatePagesT.Data.CreatePageDrawer.pageTypeSelectLabel}
                </Label>
                <Select.Root
                  items={Object.entries(pageTypes).map(([key, value]) => ({
                    id: key,
                    value: t2[value as keyof typeof t2],
                  }))}
                  onSelectedItemChange={({ selectedItem }) => {
                    if (selectedItem) {
                      setValue('type', selectedItem.value)
                      clearErrors('configs.formRedirectUrl')
                      setValue('configs.formRedirectUrl', '')
                    }
                  }}
                  // initialSelectedItem={
                  //   selectedTemplate.type
                  //     ? Object.entries(pageTypes)
                  //         .map(([key, value]) => ({
                  //           name: t2[key as keyof typeof t2],
                  //           value,
                  //         }))
                  //         .find((item) => item.value === selectedTemplate.type)
                  //     : null
                  // }
                >
                  <div className="menu-scroll relative w-full">
                    <Select.Button
                      placeholder={templatePagesT.Data.CreatePageDrawer.pageTypeSelectPlaceholder}
                      hasError={'type' in errors}
                      className={cn(
                        'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                      )}
                    >
                      {({ isOpen, selectedItem, placeholder }) => {
                        return (
                          <>
                            <p className="font-medium text-sm">
                              {selectedItem ? selectedItem?.value : placeholder}
                            </p>

                            {
                              <Icons.ArrowDown
                                width={16}
                                height={16}
                                className={cn(
                                  'stroke-[#565C61]',
                                  !isOpen
                                    ? 'rotate-0 transition-transform'
                                    : 'rotate-180 transition-transform',
                                )}
                              />
                            }
                          </>
                        )
                      }}
                    </Select.Button>
                    <Select.List className="mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => (
                          <li
                            className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                            key={item.value}
                            data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                            {...getItemProps({
                              item: { id: item.value, value: item.value },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="font-semibold text-heading text-sm">{item.value}</p>
                            </div>

                            {/* {item.active && (
                              <Icons.CheckCircle
                                width={16}
                                height={16}
                                className='fill-primary-500'
                              />
                            )} */}
                          </li>
                        ))
                      }
                    </Select.List>
                  </div>
                </Select.Root>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-medium">
                  {templatePagesT.Data.CreatePageDrawer.pageDomainSelectLabel}
                </Label>

                <Select.Root
                  items={
                    allDomains?.data?.map((domain) => ({
                      ...domain,
                      id: domain.id,
                      value: domain.name,
                    })) || []
                  }
                  onSelectedItemChange={({ selectedItem }) => {
                    if (!selectedItem) return

                    setValue('domainId', selectedItem.id)
                    setDomainName(selectedItem.value)
                    setSelectedDomainItem(selectedItem)
                  }}
                  selectedItem={selectedDomainItem}
                >
                  <div className="menu-scroll relative w-full">
                    <Select.Button
                      placeholder={templatePagesT.Data.CreatePageDrawer.pageDomainSelectPlaceholder}
                      hasError={'domainId' in errors}
                      className={cn(
                        'mb-[6px] flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                      )}
                    >
                      {({ isOpen, selectedItem, placeholder }) => {
                        return (
                          <>
                            <p className="block truncate text-start font-medium text-sm">
                              {selectedItem ? selectedItem?.value : placeholder}
                            </p>

                            {
                              <Icons.ArrowDown
                                width={16}
                                height={16}
                                className={cn(
                                  'stroke-[#565C61]',
                                  !isOpen
                                    ? 'rotate-0 transition-transform'
                                    : 'rotate-180 transition-transform',
                                )}
                              />
                            }
                          </>
                        )
                      }}
                    </Select.Button>
                    <Select.List className="max-h-[250px] rounded-3xl border bg-white p-0">
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => (
                          <li
                            className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                            key={item.value}
                            data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                            {...getItemProps({
                              item: { id: item.value, value: item.value },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="font-semibold text-heading text-sm">{item.value}</p>
                            </div>

                            {/* {item.active && (
                              <Icons.CheckCircle
                                width={16}
                                height={16}
                                className='fill-primary-500'
                              />
                            )} */}
                          </li>
                        ))
                      }
                    </Select.List>
                  </div>
                </Select.Root>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="url" className="font-medium" required>
                  {t.Data.url}
                </Label>

                <p className="font-medium text-gray-500 text-xs">
                  {templatePagesT.Data.CreatePageDrawer.pageURLDescription}
                </p>

                <div className="flex shadow-sm">
                  <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4">
                    <Icons.BarTab />
                  </Input.Adornment>

                  <Input.Field
                    {...register('slug')}
                    error={'slug' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={t.Data.urlPlaceholder}
                    id="url"
                    onChange={(e) => {
                      setUrl(e.target.value)
                    }}
                  />
                </div>
              </div>

              {domainName && url && (
                <div className="w-full">
                  <div className="relative flex w-full items-center justify-between rounded-full bg-gray-100 p-6 shadow-none">
                    <div className="flex w-full justify-between gap-1 font-medium text-[#03a0f0] text-sm tracking-tighter">
                      <p id="linkUrl" className="truncate">
                        https://{domainName}/{url}
                      </p>

                      <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                        <Icons.Copy
                          width={24}
                          height={24}
                          className="cursor-pointer stroke-[#03a0f0]"
                          onClick={() => handleTooltipCopy(`https://${domainName}/${url}`)}
                        />
                      </Tooltip>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <SheetFooter
              className={cn(
                'gap-4 p-[10x] pt-[46px] sm:flex-col sm:items-center sm:justify-center',
              )}
            >
              <Button
                type="submit"
                className="min-w-[286px]"
                isLoading={isPendingCreateTemplate}
                disabled={isPendingCreateTemplate}
              >
                {templatePagesT.Data.CreatePageDrawer.createButton}
              </Button>

              <Button
                type="button"
                variant="outlined"
                className="min-w-[286px] border-none"
                onClick={close}
              >
                {templatePagesT.Data.CreatePageDrawer.cancelButton}
              </Button>
            </SheetFooter>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
})
