import { Button, Icons, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import { funnelFilters } from '@clickmax/ui-config'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CaretDown, CheckCircle } from '@phosphor-icons/react'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import Switch from '@/components/atoms/switch'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import FunnelSchema from '@/schemas/funnel'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useEditFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { useGetListInternalProductsQuery } from '@/services/products/use-products-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatPath } from '@/utils/formatters'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

// Função para obter a categoria a partir do type
const getCategoryByType = (type: string) => {
  for (const [category, types] of Object.entries(funnelFilters)) {
    if (Object.keys(types).includes(type)) {
      return category
    }
  }
  return null
}

export type EditFunnelModalProps = {
  funnel: Funnel
}

export const EditTemplateFunnelModal = NiceModal.create(({ funnel }: EditFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Create', { returnObjects: true })
  const { close, visible } = useSheet()
  const { projectId, projectSlug } = useRouterHook()
  const { mutate: editFunnel, isPending } = useEditFunnelMutation()
  const { data: dataProducts } = useGetListInternalProductsQuery()
  const { data: allDomains } = useDomainListQuery({
    projectId,
  })

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.editTemplate),
    mode: 'all',
  })

  const filters = Object.entries(funnelFilters).map(([category, types]) => ({ category, types }))
  const categoriesType = filters?.map((item) => item.category)
  const stepsData = Array.from({ length: 16 }, (_, i) => ({ id: i + 1, value: `${i + 1}` }))

  const productId = watch('productId')
  const category = watch('category')
  const categoryType = watch('categoryType')
  const type = watch('type')
  const steps = watch('steps')
  const publishTemplate = watch('publishTemplate')
  const active = watch('active')

  useEffect(() => {
    if (funnel) {
      setValue('name', funnel.name)
      setValue('description', funnel.description)
      setValue('initialDomainId', funnel.domainId)
      setValue('initialSlug', funnel.path)
      setValue('domainId', funnel.domainId)
      setValue('slug', funnel.path)
      setValue('active', funnel.active)
      setValue('publishTemplate', funnel.template)
      setValue('category', funnel.category)
      setValue('type', funnel.type)
      setValue('steps', funnel.steps)
      setValue('categoryType', getCategoryByType(funnel.type ?? ''))
    }
  }, [funnel, setValue, allDomains])

  const getTypesByCategory = useMemo(() => {
    const selectedFilter = filters.find((filter) => filter.category === categoryType)

    if (!selectedFilter) return []

    const values = Object.entries(selectedFilter.types).map(([key]) => ({
      id: key,
      value: t.Types[key as keyof typeof t.Types] || '',
    }))

    return values
  }, [filters, categoryType, t])

  const handleClose = () => {
    close()
  }

  const onSubmit = handleSubmit(async (data) => {
    editFunnel(
      {
        data: {
          ...funnel,
          active: data.active,
          description: data.description,
          domainId: data.domainId,
          name: data.name,
          path: data.slug,
          showVideos: true,
          publishTemplate: data.publishTemplate,
          steps: data.steps,
          type: data.type,
          category: data.category,
          imageUrl: data.imageUrl,
        },
        funnelSlug: funnel.path,
        projectSlug,
      },
      {
        onSuccess: () => {
          triggerGTagEvent('click', {
            event_label: 'CTA edit',
            event_category: 'funnels',
          })
          appToast.success({
            title: t.Toast.Success.title,
            description: t.Toast.Success.description,
          })
          close()

          return
        },
      },
    )
  })

  const handleInputPathChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="max-h-[95vh] w-full max-w-[640px] overflow-y-scroll p-0 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-full flex-col gap-4 border-[#000]/10 border-b p-8">
            <button type="button" onClick={handleClose} className="self-end">
              <Icons.Close />
            </button>
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {t.editTemplate}
            </Modal.Title>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmit(e)
            }}
            className="flex w-full flex-1 flex-col gap-6 p-8"
          >
            <div className="flex w-full flex-col gap-6">
              <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
                {t.basicData}
              </span>

              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-inter font-semibold text-[#565C61] text-sm">
                  {t.Form.Name.label}
                </Label>

                <Input.Field
                  type="text"
                  id="name"
                  placeholder={t.Form.Name.placeholder}
                  {...register('name', {
                    onChange: (e) => {
                      handleInputPathChange(e)
                    },
                  })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="description"
                  className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                >
                  {t.Form.Description.label}
                  <span className="font-medium text-[#989EA4]">{t.Form.Description.optional}</span>
                </Label>

                <TextArea
                  id="description"
                  placeholder={t.Form.Description.placeholder}
                  {...register('description', {
                    onChange: (e) => {
                      handleInputPathChange(e)
                    },
                  })}
                />
              </div>

              <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
                {t.categories}
              </span>

              <div className="flex flex-1 flex-col gap-2">
                <div className="grid grid-cols-3 rounded-full bg-gray-100 p-2">
                  <button
                    type="button"
                    onClick={() => setValue('category', 'basic')}
                    className={cn('flex w-full items-center justify-center rounded-full py-2', {
                      'bg-white': category === 'basic',
                    })}
                  >
                    {t.Form.Type.Items.basic}
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('category', 'premium')}
                    className={cn('flex w-full items-center justify-center rounded-full py-2', {
                      'bg-white': category === 'premium',
                    })}
                  >
                    {t.Form.Type.Items.premium}
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('category', 'special')}
                    className={cn('flex w-full items-center justify-center rounded-full py-2', {
                      'bg-white': category === 'special',
                    })}
                  >
                    {t.Form.Type.Items.special}
                  </button>
                </div>
              </div>

              {category === 'special' && (
                <div className="flex flex-1 flex-col gap-2">
                  <Label
                    htmlFor="productId"
                    className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                  >
                    {t.Form.Offer.label}
                  </Label>

                  <Select.Root
                    items={
                      dataProducts?.map((product) => ({
                        ...product,
                        id: product.id,
                        value: product.name,
                      })) || []
                    }
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('productId', selectedItem?.id)
                    }}
                    selectedItem={{
                      id: productId,
                      value: dataProducts?.find((item) => item.id === productId)?.name || '',
                    }}
                  >
                    <div className="menu-scroll relative w-full">
                      <Select.Button
                        placeholder={t.Form.Offer.placeholder}
                        hasError={'productId' in errors}
                        className={cn(
                          'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="font-medium text-sm">
                                {selectedItem?.value || placeholder}
                              </p>
                              {
                                <CaretDown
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
                                item: { id: item.id, value: item.value },
                                index,
                              })}
                            >
                              <div className="w-full text-start">
                                <p className="font-semibold text-heading text-sm">{item.value}</p>
                              </div>
                              {item.id === productId && (
                                <CheckCircle width={16} height={16} className="fill-primary-500" />
                              )}
                            </li>
                          ))
                        }
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>
              )}

              <div className="flex flex-1 flex-col gap-2">
                <Label
                  htmlFor="category"
                  className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                >
                  {t.Form.Category.label}
                </Label>

                <Select.Root
                  items={
                    categoriesType?.map((item) => ({
                      id: item,
                      value: t.Categories[item as keyof typeof t.Categories],
                    })) || []
                  }
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('categoryType', selectedItem?.id)
                  }}
                  selectedItem={{
                    id: categoryType,
                    value: t.Categories[categoryType as keyof typeof t.Categories] ?? '',
                  }}
                >
                  <div className="menu-scroll relative w-full">
                    <Select.Button
                      placeholder={t.Form.Category.placeholder}
                      hasError={'categoryType' in errors}
                      className={cn(
                        'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                      )}
                    >
                      {({ isOpen, selectedItem, placeholder }) => {
                        return (
                          <>
                            <p className="font-medium text-sm">
                              {selectedItem?.value || placeholder}
                            </p>
                            {
                              <CaretDown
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
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="font-semibold text-heading text-sm">{item.value}</p>
                            </div>
                            {item.id === productId && (
                              <CheckCircle width={16} height={16} className="fill-primary-500" />
                            )}
                          </li>
                        ))
                      }
                    </Select.List>
                  </div>
                </Select.Root>
              </div>

              {categoryType && (
                <div className="flex flex-1 flex-col gap-2">
                  <Label
                    htmlFor="type"
                    className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                  >
                    {t.Form.Type.label}
                  </Label>

                  <Select.Root
                    items={getTypesByCategory}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', selectedItem?.id)
                    }}
                    selectedItem={
                      type
                        ? {
                            id: type,
                            value: t.Types[type as keyof typeof t.Types] ?? '',
                          }
                        : null
                    }
                  >
                    <div className="menu-scroll relative w-full">
                      <Select.Button
                        placeholder={t.Form.Type.placeholder}
                        hasError={'type' in errors}
                        className={cn(
                          'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="font-medium text-sm">
                                {selectedItem?.value || placeholder}
                              </p>
                              {
                                <CaretDown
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
                                item: { id: item.id, value: item.value },
                                index,
                              })}
                            >
                              <div className="w-full text-start">
                                <p className="font-semibold text-heading text-sm">{item.value}</p>
                              </div>
                              {item.id === productId && (
                                <CheckCircle width={16} height={16} className="fill-primary-500" />
                              )}
                            </li>
                          ))
                        }
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>
              )}

              <div className="flex flex-1 flex-col gap-2">
                <Label
                  htmlFor="steps"
                  className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                >
                  {t.Form.StepNumber.label}
                </Label>

                <Select.Root
                  items={stepsData}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('steps', selectedItem?.id)
                  }}
                  selectedItem={{
                    id: steps,
                    value: steps,
                  }}
                >
                  <div className="menu-scroll relative w-full">
                    <Select.Button
                      placeholder={t.Form.StepNumber.placeholder}
                      hasError={'steps' in errors}
                      className={cn(
                        'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                      )}
                    >
                      {({ isOpen, selectedItem, placeholder }) => {
                        return (
                          <>
                            <p className="font-medium text-sm">
                              {selectedItem?.value || placeholder}
                            </p>
                            {
                              <CaretDown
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
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="font-semibold text-heading text-sm">{item.value}</p>
                            </div>
                            {item.id === productId && (
                              <CheckCircle width={16} height={16} className="fill-primary-500" />
                            )}
                          </li>
                        ))
                      }
                    </Select.List>
                  </div>
                </Select.Root>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <Label
                  htmlFor="steps"
                  className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                >
                  {t.Form.Status.label}
                </Label>

                <div className="mt-4 flex items-center gap-4">
                  <Switch
                    id="active"
                    enabled={active}
                    onChange={async (value: boolean) => {
                      setValue('active', value)
                    }}
                  />

                  <span className="text-[#565C61] text-sm">
                    {t.Form.Status[active ? 'active' : 'inactive']}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <Label
                  htmlFor="steps"
                  className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                >
                  {t.Form.PublishTemplate.label}
                </Label>

                <div className="mt-4 flex items-center gap-4">
                  <Switch
                    id="publishTemplate"
                    enabled={publishTemplate}
                    onChange={async (value: boolean) => {
                      setValue('publishTemplate', value)
                    }}
                  />

                  <span className="text-[#565C61] text-sm">
                    {t.Form.PublishTemplate[publishTemplate ? 'active' : 'inactive']}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex w-full justify-end gap-4">
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
                  className="w-full min-w-[160px] max-w-[160px]"
                  variant="outlined"
                >
                  {t.Actions.cancel}
                </Button>
              </Modal.Cancel>
              <Button
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': isPending,
                })}
                disabled={isPending}
              >
                {isPending ? <Spinner className="h-5 w-5" /> : t.Actions.edit}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
