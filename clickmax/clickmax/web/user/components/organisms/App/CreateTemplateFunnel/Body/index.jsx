'use client'

import { useParams, useRouter as useNextRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Icons } from '@/components/atoms'
import {
  SectionBox,
  Label,
  Input,
  Button,
  Select,
  Icons as ClickMaxIcons,
} from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { formatPath } from '@/utils/formatters'
import { FormKeys, Modals } from '@/constants'
import { FunnelSchema } from '@/schemas'
import { funnelFilters } from '@clickmax/config'
import { useErrors } from '@/hooks'

export default function Body () {
  const t = useTranslations('CreateTemplateFunnel.Body')
  const t2 = useTranslations('CreateFunnel.Data')
  const errorMessages = useTranslations('Error')

  const router = useNextRouter()
  const { projectSlug } = useParams()

  const { getMessage } = useErrors(errorMessages)

  const [selectedCategoryPlan, setSelectedCategoryPlan] = useState('basic')
  const [selectedOffer, setSelectedOffer] = useState()
  const [selectedCategory, setSelectedCategory] = useState()
  const [selectedType, setSelectedType] = useState()
  const [selectedSteps, setSelectedSteps] = useState()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.create),
    mode: 'all',
    defaultValues: {
      category: 'basic',
      active: true,
    },
  })

  const { funnel: { create, changeThumb } } = useSnapshot(globalStore)
  const { product: { listInternalProducts } } = useSnapshot(globalStore)

  const filters = Object.entries(funnelFilters).map(([category, types]) => ({ category, types }))
  const steps = Array.from({ length: 16 }, (_, i) => ({ id: (i + 1), value: (i + 1) }))

  const getTypesByCategory = (category) => {
    const selectedFilter = filters.find(filter => filter.category === category)

    if (!selectedFilter) return []

    return Object.entries(selectedFilter.types).map(([key, value]) => ({
      id: key,
      name: value
    }))
  }

  const handleInputPathChange = (value) => {
    const inputPathFormatted = formatPath(value)

    setValue('path', inputPathFormatted)
  }

  const handleSetCategory = (category) => {
    setSelectedCategoryPlan(category)
    setValue('category', category)
  }

  const onSubmit = handleSubmit(async (data) => {
    const queryParams = new URLSearchParams(
      typeof window === 'undefined' ? null : window.location.search
    )

    const templateId = queryParams.get('id')

    const { isSuccess, response, error } = await globalActions.funnel.create({
      projectSlug,
      templateId,
      ...data,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t2('Toast.title'),
        description: t2('Toast.description'),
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
  })

  useEffect(() => {
    globalActions.product.listInternalProducts()
  }, [])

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
    <>
      <div className="pb-6 flex">
        <form
          id={FormKeys.CREATE_FUNNEL_TEMPLATE}
          onSubmit={onSubmit}
          className="flex flex-col gap-8 rounded-2xl w-full"
        >
          <SectionBox.Assembled
            title={t('DataSection.title')}
            subtitle={t('DataSection.description')}
          >
            <div className="flex w-full flex-col gap-6">
              <div className="w-full">
                <Label className="text-sm font-medium">
                  {t('DataSection.nameInput')}
                </Label>

                <Input.Field
                  id="name"
                  className="mt-4"
                  error={'name' in errors}
                  placeholder={t('DataSection.placeholder')}
                  {...register('name', {
                    onChange: (e) => {
                      setValue('name', e.target.value)
                      handleInputPathChange(e.target.value)
                      globalActions.funnel.setCreating()
                    }
                  })}
                />
              </div>

              <div className="w-full">
                <Label className="text-sm font-medium">
                  {t('DataSection.descriptionInput')}
                </Label>

                <Input.Field
                  id="description"
                  className="mt-4"
                  error={'description' in errors}
                  placeholder={t('DataSection.placeholder')}
                  {...register('description', {
                    onChange: (e) => {
                      globalActions.funnel.setCreating()
                    }
                  })}
                />
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('CategorySection.title')}
            subtitle={t('CategorySection.description')}
          >
            <div className='w-full flex flex-col gap-8'>
              <div className='w-full flex justify-between bg-gray-100 rounded-full p-2'>
                <button
                  type='button'
                  onClick={() => handleSetCategory('basic')}
                  className={cn('min-w-[221px] py-4 flex justify-center items-center rounded-full', selectedCategoryPlan === 'basic' && 'bg-white')}
                >
                  {t('CategorySection.free')}
                </button>

                <button
                  type='button'
                  onClick={() => handleSetCategory('premium')}
                  className={cn('min-w-[221px] py-4 flex justify-center items-center rounded-full', selectedCategoryPlan === 'premium' && 'bg-white')}
                >
                  {t('CategorySection.premium')}
                </button>

                <button
                  type='button'
                  onClick={() => handleSetCategory('special')}
                  className={cn('min-w-[221px] py-4 flex justify-center items-center rounded-full', selectedCategoryPlan === 'special' && 'bg-white')}
                >
                  {t('CategorySection.special')}
                </button>
              </div>

              <div className='w-full flex flex-col gap-4'>
                {
                  selectedCategoryPlan === 'special' && (
                    <div className='w-full flex flex-col gap-2'>
                      <Label className="text-sm font-medium">
                        {t('CategorySection.offerInput')}
                      </Label>

                      <Select.Root
                        items={listInternalProducts.data}
                        onSelectedItemChange={({ selectedItem }) => {
                          setValue('productId', selectedItem.id)
                          setSelectedOffer(selectedItem.name)
                          globalActions.funnel.setCreating()
                        }}
                        selectedItem={{ id: selectedOffer, value: selectedOffer }}
                      >
                        <div className="relative menu-scroll w-full">
                          <Select.Button
                            placeholder={t('CategorySection.offerPlaceholder')}
                            hasError={'productId' in errors}
                            className={cn(
                              'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                            )}
                          >
                            {({ isOpen, selectedItem, placeholder }) => {
                              return (
                                <>
                                  <p className="text-sm font-medium">
                                    {selectedItem.value ? selectedItem?.value : placeholder}
                                  </p>
                                  {
                                    <ClickMaxIcons.ArrowDown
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
                                      <ClickMaxIcons.CheckCircle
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
                  )
                }

                <div className='w-full flex flex-col gap-2'>
                  <Label className="text-sm font-medium">
                    {t('CategorySection.categoryInput')}
                  </Label>

                  <Select.Root
                    items={filters}
                    onSelectedItemChange={({ selectedItem }) => {
                      setSelectedCategory(selectedItem.category)
                      setSelectedType('')
                      globalActions.funnel.setCreating()
                    }}
                    selectedItem={{ id: selectedCategory, value: selectedCategory }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('CategorySection.categoryPlaceholder')}
                        className={cn('border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4')}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem.value ? t(`CategorySection.Categories.${selectedItem?.value}`) : placeholder}
                              </p>
                              {
                                <ClickMaxIcons.ArrowDown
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
                                  item: { id: item.category, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {t(`CategorySection.Categories.${item.category}`)}
                                  </p>
                                </div>
                                {item.active && (
                                  <ClickMaxIcons.CheckCircle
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

                {selectedCategory && (
                  <div className='w-full flex flex-col gap-2'>
                    <Label className="text-sm font-medium">
                      {t('CategorySection.typeInput')}
                    </Label>

                    <Select.Root
                      items={getTypesByCategory(selectedCategory)}
                      onSelectedItemChange={({ selectedItem }) => {
                        setSelectedType(selectedItem.id)
                        setValue('type', selectedItem.id)
                        globalActions.funnel.setCreating()
                      }}
                      selectedItem={{ id: selectedType, value: selectedType }}
                    >
                      <div className="relative menu-scroll w-full">
                        <Select.Button
                          placeholder={t('CategorySection.typePlaceholder')}
                          hasError={'type' in errors}
                          className={cn('border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4')}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="text-sm font-medium">
                                  {selectedItem.value ? t(`CategorySection.Types.${selectedItem?.id}`) : placeholder}
                                </p>
                                {
                                  <ClickMaxIcons.ArrowDown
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

                        <Select.List className="bg-white border rounded-3xl max-h-[200px] mt-2 p-0">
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
                                    item: { id: item.id, value: item.value },
                                    index,
                                  })}
                                >
                                  <div className="w-full text-start">
                                    <p className="text-heading text-sm font-semibold">
                                      {t(`CategorySection.Types.${item.id}`)}
                                    </p>
                                  </div>
                                  {item.active && (
                                    <ClickMaxIcons.CheckCircle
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
                )}

                <div className='w-full flex flex-col gap-2'>
                  <Label className="text-sm font-medium">
                    {t('CategorySection.stepsInput')}
                  </Label>

                  <Select.Root
                    items={steps}
                    onSelectedItemChange={({ selectedItem }) => {
                      setSelectedSteps(selectedItem.id)
                      setValue('steps', selectedItem.id)
                      globalActions.funnel.setCreating()
                    }}
                    selectedItem={{ id: selectedSteps, value: selectedSteps }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('CategorySection.stepsPlaceholder')}
                        className={cn('border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4')}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem.value ? selectedSteps : placeholder}
                              </p>
                              {
                                <ClickMaxIcons.ArrowDown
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

                      <Select.List className="bg-white border rounded-3xl max-h-[200px] mt-2 p-0">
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
                                  item: { id: item.id, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {item.id}
                                  </p>
                                </div>
                                {item.active && (
                                  <ClickMaxIcons.CheckCircle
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
              </div>
            </div>
          </SectionBox.Assembled>

          <div className="flex justify-between pb-6 px-6">
            <div className="flex gap-2 items-center">
              <Icons.CheckCircleFilled2 />

              <p className="leading-8 text-cap font-semibold text-gray-800">
                {t('completeInfo')}
              </p>
            </div>

            <div className='flex items-center gap-8'>
              <Button
                form={FormKeys.CREATE_FUNNEL_TEMPLATE}
                type="submit"
                disabled={!create.creating || create.isLoading || changeThumb.isLoading}
            isLoading={create.isLoading || changeThumb.isLoading}
                className="h-12 min-w-[288px] text-sm font-semibold flex justify-center items-center"
              >
                {t('createButton')}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}
