import type { GetInternalProducts2xxItem } from '@clickmax/products-sdk'
import { Button, Input, Label, Icons as NewIcons, SectionBox, Select } from '@clickmax/ui'
import { pageBlockTypes, pageFilters, pageTypes } from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import Icons from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import Typography from '@/components/atoms/typography'
import ElevioModal from '@/components/molecules/elevio-modal'
import FileDrop from '@/components/molecules/file-drop'
import type { SearchSelectProps } from '@/components/molecules/search-select'
import SearchSelect from '@/components/molecules/search-select'
import { FormKeys } from '@/constants/form-keys'
import useRouterHook from '@/hook/use-router'
import PageSchema from '@/schemas/page'
import type { Pack } from '@/services/filters/filters-contract'
import { useFilterDomainsQuery, useGetPacksQuery } from '@/services/filters/use-filter-query'
import type { EditPageRequest } from '@/services/pages/pages-contract'
import {
  useChangePagePackImagelMutation,
  useChangePageThumbnailMutation,
  useEditPageMutation,
} from '@/services/pages/use-pages-mutation'
import { useShowPageQuery } from '@/services/pages/use-pages-query'
import { useGetListInternalProductsQuery } from '@/services/products/use-products-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatFileSize } from '@/utils/format-file-size'

type Category = 'basic' | 'premium' | 'special'
type FilesUpload = File
type ImageUpload = { file?: File; imageUrl: string }
type SelectItem = { id: string; value: string }

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('EditTemplatePage.Body', { returnObjects: true })
  const t4 = translations('PageBlockTypes', { returnObjects: true })

  const navigate = useNavigate()
  const { orgSlug, projectSlug, pageSlug } = useRouterHook()

  const { mutateAsync: editTemplate, isPending: isPendingCreateTemplate } = useEditPageMutation()

  const { mutateAsync: changeThumbnail, isPending: isPendingChangeMutation } =
    useChangePageThumbnailMutation()

  const { mutateAsync: changePackImage, isPending: isPendingPackImage } =
    useChangePagePackImagelMutation()

  const [isMainPage, setIsMainPage] = useState(false)
  const [hasPriority, setHasPriority] = useState(false)
  const [selectedColor, setSelectedColor] = useState('#eff1f7')
  const [selectedCategory, setSelectedCategory] = useState('basic')
  const [isTemplatePublished, setIsTemplatePublished] = useState(false)
  const [selectedOffer, setSelectedOffer] = useState<string>()
  const [image, setImage] = useState<ImageUpload | undefined>()
  const [imageSecondary, setImageSecondary] = useState<ImageUpload | undefined>()

  const { data: showTemplatePage } = useShowPageQuery({
    projectSlug,
    pageSlug,
  })

  const { data: packs } = useGetPacksQuery({ projectSlug })
  const { data: listInternalProducts } = useGetListInternalProductsQuery()
  const { data: domainsData } = useFilterDomainsQuery({ projectSlug })

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm<z.infer<typeof PageSchema.editTemplate>>({
    resolver: zodResolver(PageSchema.editTemplate),
    mode: 'all',
    values: {
      ...(showTemplatePage as unknown as z.infer<typeof PageSchema.editTemplate>),
      thumbnail: showTemplatePage?.imageUrl || '',
      packImageUrl: showTemplatePage?.packImageUrl,
    },
  })

  const watchTypeField = watch('type')

  const handleSetCategory = (category: Category) => {
    setSelectedCategory(category)
    setValue('category', category)
  }

  const uploadImage = (files: FilesUpload[]) => {
    if (!files.length) return

    const file = files[0]

    if (!file) return

    const imageUrl = URL.createObjectURL(file)

    setImage({ file, imageUrl })
    setValue('thumbnail', file)
  }

  const uploadImageSecondary = (files: FilesUpload[]) => {
    if (!files.length) return

    const file = files[0]
    if (!file) return

    const imageUrl = URL.createObjectURL(file)

    setImageSecondary({ file, imageUrl })
    setValue('packImageUrl', file)
  }

  const typesInit = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name,
  }))
  const types = [...typesInit, { id: 'Bloco', name: 'Bloco' }]

  const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({
    id,
    name: t.Themes[name as keyof typeof t.Themes],
  }))
  // TODO: Mostrar opções de cores quando tivermos retorno do design
  // const colors = Object.entries(pageFilters.color).map(([id, name]) => ({ id, name: t(`Colors.${name}`) }))
  const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: t.Elements[name as keyof typeof t.Elements],
  }))

  const [selectedPack, setSelectedPack] = useState<Pack>()
  const [selectedType, setSelectedType] = useState<string>()
  const [selectedSearchedThemes, setSelectedSearchedThemes] = useState<
    SearchSelectProps['filters']
  >([])
  // const [selectedSearchedColors, setSelectedSearchedColors] = useState([])
  const [selectedSearchedElements, setSelectedSearchedElements] = useState<
    SearchSelectProps['filters']
  >([])

  const handleSlug = (e: React.ChangeEvent<HTMLInputElement>) => {
    const slug = e.target.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/--+/g, '-')

    setValue('slug', slug)
  }

  useEffect(() => {
    if (
      selectedSearchedThemes.length > 0 ||
      /* selectedSearchedColors.length > 0 || */ selectedSearchedElements.length > 0
    ) {
      const ids = [
        ...selectedSearchedThemes.map((item) => item.id),
        // ...selectedSearchedColors.map(item => item.id),
        ...selectedSearchedElements.map((item) => item.id),
      ]
      setValue('tags', ids)
    }
  }, [selectedSearchedThemes, selectedSearchedElements])

  useEffect(() => {
    if (domainsData) {
      if (domainsData.length === 1) {
        setValue('domainId', domainsData[0].id)
      }
    }
  }, [domainsData])

  const onSubmit = handleSubmit(async (payload) => {
    await editTemplate(
      {
        projectSlug,
        pageSlug,
        ...showTemplatePage,
        ...payload,
        publishTemplate: isTemplatePublished,
        hasPriority,
      } as EditPageRequest,
      {
        onSuccess: (response) => {
          if (response?.slug && (image?.file || imageSecondary?.file)) {
            if (image?.file) {
              void changeThumbnail({
                file: image?.file,
                projectSlug,
                pageSlug: response?.slug,
              })
            }
            if (imageSecondary?.file) {
              void changePackImage(
                {
                  file: imageSecondary?.file,
                  projectSlug,
                  pageSlug: response?.slug,
                },
                {
                  onSuccess: () => {
                    appToast.success({
                      title: t.Toast.title,
                      description: t.Toast.description,
                    })

                    void navigate({
                      to: `/${orgSlug}/creator/pages`,
                    })
                  },
                  onError: () => {
                    appToast.error({
                      title: '',
                      description: t.Toast.errorDescription,
                    })
                  },
                },
              )
            } else {
              appToast.success({
                title: t.Toast.title,
                description: t.Toast.description,
              })

              void navigate({
                to: `/${orgSlug}/creator/pages`,
              })
            }
          } else {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })

            void navigate({
              to: `/${orgSlug}/creator/pages`,
            })
          }
        },
      },
    )
  })

  useEffect(() => {
    if (showTemplatePage && packs) {
      setImage({ imageUrl: showTemplatePage?.imageUrl })
      setIsMainPage(showTemplatePage?.isMainPackPage)
      setSelectedCategory(showTemplatePage?.category)
      setSelectedColor(`#${showTemplatePage?.hex}`)
      setIsTemplatePublished(
        showTemplatePage?.template || showTemplatePage?.configs?.publishBlockTemplate,
      )
      setHasPriority(showTemplatePage?.hasPriority)

      const selectedSearchedThemesShow = themes.filter((theme) =>
        showTemplatePage?.tags?.includes(theme.id),
      )
      const selectedSearchedElementsShow = elements.filter((theme) =>
        showTemplatePage?.tags?.includes(theme.id),
      )
      const selectedTypeShow = types.filter((theme) => showTemplatePage?.type?.includes(theme.id))
      const selectedPackShow = packs.data.filter((theme) =>
        showTemplatePage?.packName?.includes(theme.name),
      )

      setSelectedSearchedThemes(selectedSearchedThemesShow)
      setSelectedSearchedElements(selectedSearchedElementsShow)
      setSelectedType(selectedTypeShow[0]?.id)
      setSelectedPack(selectedPackShow[0])

      if (showTemplatePage?.packImageUrl) {
        setImageSecondary({ imageUrl: showTemplatePage?.packImageUrl })
      }
    }
  }, [showTemplatePage, packs])

  return (
    <>
      <div className="flex gap-32 pb-6">
        <form
          id={FormKeys.CREATE_PAGE}
          onSubmit={(e) => {
            e.preventDefault()
            void onSubmit(e)
          }}
          className="flex w-full flex-col gap-8 rounded-2xl"
        >
          <SectionBox.Assembled title={t.data} subtitle={t.dataDescription}>
            <div className="flex w-full flex-col gap-6">
              <div className="w-full">
                <Label htmlFor="name" className="font-medium text-sm">
                  {t.name}
                </Label>
                <Input.Field
                  id="name"
                  className="mt-4"
                  error={'name' in errors}
                  placeholder={t.namePlaceholder}
                  {...register('name', {
                    onChange: (e) => {
                      setValue('packName', e.target.value)
                      handleSlug(e)
                    },
                  })}
                />
              </div>

              <div className="w-full">
                <Label htmlFor="description" className="font-medium text-sm">
                  {t.name}
                </Label>
                <Input.Field
                  id="description"
                  className="mt-4"
                  error={'description' in errors}
                  placeholder={t.namePlaceholder}
                  {...register('description')}
                />
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled title={t.personalize} subtitle={t.personalizeDescription}>
            <div className="flex w-full flex-row gap-8">
              <div className="flex w-full flex-col gap-6">
                <div className="flex w-full items-center justify-between">
                  <p>{t.mainPage}</p>
                  <Switch
                    enabled={isMainPage}
                    disabled={!packs?.data?.length}
                    onChange={(active) => {
                      setValue('isMainPackPage', active)
                      setIsMainPage(active)
                    }}
                  />
                </div>

                {isMainPage ? (
                  <div className="flex w-full items-center justify-between">
                    <Label htmlFor="type" className="font-medium text-sm">
                      {t.color}
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        id="hs-color-input"
                        title={t.colorInputTitle}
                        type="color"
                        value={selectedColor}
                        onChange={(e) => {
                          setSelectedColor(e.target.value)
                          setValue('hex', e.target.value.replace('#', ''))
                        }}
                        className="block h-6 w-6 cursor-pointer rounded bg-transparent disabled:pointer-events-none disabled:opacity-50"
                      />
                      <Input.Field
                        type="text"
                        value={selectedColor}
                        onChange={(e) => {
                          setSelectedColor(e.target.value)
                          setValue('hex', e.target.value.replace('#', ''))
                        }}
                        className="max-w-[120px] uppercase"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full">
                    <Label htmlFor="type" className="font-medium text-sm">
                      {t.packPage}
                    </Label>
                    <Select.Root
                      items={
                        packs?.data.map((item) => ({
                          ...item,
                          value: item.name,
                        })) || []
                      }
                      onSelectedItemChange={({ selectedItem }) => {
                        const newItem = selectedItem as unknown as Pack
                        if (newItem) {
                          setValue('packName', newItem.name)
                          setSelectedPack(newItem)
                          setSelectedColor(`#${newItem.hex}`)
                        }
                      }}
                      selectedItem={{
                        id: selectedPack?.id || '',
                        value: selectedPack?.name || '',
                      }}
                    >
                      <div className="menu-scroll relative w-full">
                        <Select.Button
                          placeholder={t.select}
                          hasError={'packName' in errors}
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
                                  <NewIcons.ArrowDown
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
                            items.map((item, index) => {
                              return (
                                <li
                                  className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                  key={item.value}
                                  data-state={
                                    highlightedIndex === index ? 'selected' : 'unselected'
                                  }
                                  {...getItemProps({
                                    item: {
                                      id: item.id,
                                      value: item.value,
                                    },
                                    index,
                                  })}
                                >
                                  <div className="w-full text-start">
                                    <p className="font-semibold text-heading text-sm">
                                      {item.value}
                                    </p>
                                  </div>
                                </li>
                              )
                            })
                          }
                        </Select.List>
                      </div>
                    </Select.Root>
                  </div>
                )}

                <hr className="w-full bg-gray-300" />

                {image?.file ? (
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-gray-100 p-2">
                        <NewIcons.File width={24} height={24} />
                      </div>
                      <p className="font-medium text-black-base text-sm">
                        {image.file?.name.split('.')[0]}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-black-base text-xs uppercase">
                        {image.file?.type.split('/').pop()}
                      </p>
                      |
                      <p className="min-w-max font-medium text-black-base text-xs">
                        {formatFileSize(image.file?.size)}
                      </p>
                      |
                      <Icons.Delete
                        className="cursor-pointer stroke-gray-500"
                        width={16}
                        height={16}
                        onClick={() => setImage(undefined)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between">
                    <p>{t.uploadImage}</p>
                    <FileDrop
                      fileDropConfig={{
                        onDrop: (e) => uploadImage(e),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className={cn(
                          'btn min-w-[164.47px]',
                          'thumbnail' in errors && 'cm-input-error',
                        )}
                        variant="outlined"
                      >
                        {t.uploadFile}
                      </Button>
                    </FileDrop>
                  </div>
                )}

                {imageSecondary?.file ? (
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-gray-100 p-2">
                        <NewIcons.File width={24} height={24} />
                      </div>
                      <p className="font-medium text-black-base text-sm">
                        {imageSecondary.file?.name.split('.')[0]}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-black-base text-xs uppercase">
                        {imageSecondary.file?.type.split('/').pop()}
                      </p>
                      |
                      <p className="min-w-max font-medium text-black-base text-xs">
                        {formatFileSize(imageSecondary.file?.size)}
                      </p>
                      |
                      <Icons.Delete
                        className="cursor-pointer stroke-gray-500"
                        width={16}
                        height={16}
                        onClick={() => setImageSecondary(undefined)}
                      />
                    </div>
                  </div>
                ) : (
                  isMainPage && (
                    <div className="flex w-full items-center justify-between">
                      <p>{t.uploadImageSecondary}</p>
                      <FileDrop
                        fileDropConfig={{
                          onDrop: (e) => uploadImageSecondary(e),
                          accept: { 'image/*': ['.png', '.jpg'] },
                        }}
                      >
                        <Button
                          type="button"
                          className={cn(
                            'btn min-w-[164.47px]',
                            'packImageUrl' in errors && 'cm-input-error',
                          )}
                          variant="outlined"
                        >
                          {t.uploadFile}
                        </Button>
                      </FileDrop>
                    </div>
                  )
                )}
              </div>

              {isMainPage ? (
                <div
                  className="pointer-events-none relative z-10 flex h-[296px] w-full max-w-[256px] flex-col items-center justify-center self-stretch overflow-hidden rounded-2xl transition-opacity duration-700 ease-in-out group-hover:opacity-0"
                  style={{
                    background: `linear-gradient(to bottom, ${selectedColor}, ${selectedColor === '#eff1f7' ? '#d8dae0' : 'rgba(0, 0, 0, 1)'}`,
                  }}
                >
                  {image?.imageUrl ? (
                    <img
                      src={image.imageUrl}
                      width={226}
                      height={220}
                      alt="Thumbnail"
                      className="absolute right-[15px] bottom-0 z-30 h-[220px] w-[226px] rounded-lg bg-no-repeat object-cover shadow-box-shadow"
                    />
                  ) : (
                    <div className="absolute right-[15px] bottom-0 z-30 flex h-[220px] w-[226px] items-center justify-center rounded-t-lg bg-white">
                      <Icons.Plus width={32} height={32} className="stroke-gray-300" />
                    </div>
                  )}

                  {imageSecondary?.imageUrl ? (
                    <img
                      src={imageSecondary.imageUrl}
                      width={189}
                      height={150}
                      alt={t.uploadImageSecondary}
                      className="absolute top-5 right-[15px] bottom-0 z-20 h-[150px] w-[189px] rounded-lg shadow-[14.242px_15.337px_14.461px_-1.096px_rgba(0,0,0,0.35)]"
                    />
                  ) : (
                    <div className="absolute top-5 right-[15px] bottom-0 z-20 flex h-[150px] w-[189px] items-start justify-center rounded-t-lg bg-gray-100 pt-8">
                      <Icons.Plus width={32} height={32} className="stroke-gray-300" />
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="pointer-events-none relative z-10 flex h-[247px] w-full max-w-[256px] flex-col items-center justify-end self-stretch overflow-hidden rounded-2xl transition-opacity duration-700 ease-in-out group-hover:opacity-0"
                  style={{
                    background: `linear-gradient(to bottom, ${selectedColor}, ${selectedColor === '#eff1f7' ? '#d8dae0' : 'rgba(0, 0, 0, 1)'}`,
                  }}
                >
                  {image?.imageUrl ? (
                    <div className="flex h-[227px] w-full max-w-[226px] items-center justify-center rounded-t-lg">
                      <img
                        src={image.imageUrl}
                        width={216}
                        height={227}
                        alt="Thumbnail"
                        className="z-20 min-h-full min-w-full self-stretch rounded-t-lg bg-no-repeat object-cover shadow-[8px_10px_7.4px_-4px_rgba(0,0,0,0.30)]"
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-[227px] w-full max-w-[216px] items-center justify-center rounded-t-lg bg-white">
                      <Icons.Plus width={32} height={32} className="stroke-gray-300" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled title={t.type} subtitle={t.typeDescription}>
            <div className="flex w-full flex-col gap-8">
              <div className="flex w-full justify-between rounded-full bg-gray-100 p-2">
                <button
                  type="button"
                  onClick={() => handleSetCategory('basic')}
                  className={cn(
                    'flex min-w-[221px] items-center justify-center rounded-full py-4',
                    selectedCategory === 'basic' && 'bg-white',
                  )}
                >
                  {t.Categories.basic}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCategory('premium')}
                  className={cn(
                    'flex min-w-[221px] items-center justify-center rounded-full py-4',
                    selectedCategory === 'premium' && 'bg-white',
                  )}
                >
                  {t.Categories.premium}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCategory('special')}
                  className={cn(
                    'flex min-w-[221px] items-center justify-center rounded-full py-4',
                    selectedCategory === 'special' && 'bg-white',
                  )}
                >
                  {t.Categories.special}
                </button>
              </div>

              <div className="flex w-full flex-col gap-4">
                {selectedCategory === 'special' && (
                  <div className="flex w-full flex-col gap-2">
                    <Label htmlFor="linkedOffer" className="font-medium text-sm">
                      {t.linkedOffer}
                    </Label>
                    <Select.Root
                      items={(listInternalProducts as unknown as SelectItem[]) || []}
                      onSelectedItemChange={({ selectedItem }) => {
                        const selectedProduct =
                          selectedItem as unknown as GetInternalProducts2xxItem
                        setValue('productId', String(selectedItem?.id) || '')
                        setSelectedOffer(selectedProduct.name)
                      }}
                      selectedItem={{
                        id: selectedOffer || '',
                        value: selectedOffer || '',
                      }}
                    >
                      <div className="menu-scroll relative w-full">
                        <Select.Button
                          placeholder={t.select}
                          hasError={'type' in errors}
                          className={cn(
                            'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                          )}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="font-medium text-sm">
                                  {selectedItem?.value ? selectedItem?.value : placeholder}
                                </p>
                                {
                                  <NewIcons.ArrowDown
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
                            items.map((item, index) => {
                              const selectedProduct = item as unknown as GetInternalProducts2xxItem
                              return (
                                <li
                                  className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                  key={item.value}
                                  data-state={
                                    highlightedIndex === index ? 'selected' : 'unselected'
                                  }
                                  {...getItemProps({
                                    item: {
                                      id: selectedProduct.name,
                                      value: item.value,
                                    },
                                    index,
                                  })}
                                >
                                  <div className="w-full text-start">
                                    <p className="font-semibold text-heading text-sm">
                                      {selectedProduct.name}
                                    </p>
                                  </div>
                                </li>
                              )
                            })
                          }
                        </Select.List>
                      </div>
                    </Select.Root>
                  </div>
                )}
                <div className="flex w-full flex-col gap-2">
                  <Label htmlFor="typePage" className="font-medium text-sm">
                    {t.typePage}
                  </Label>
                  <Select.Root
                    items={(types as unknown as SelectItem[]) || []}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', (selectedItem?.id as string) || '')
                      setSelectedType((selectedItem?.id as string) || '')
                    }}
                    selectedItem={{
                      id: selectedType || '',
                      value: selectedType || '',
                    }}
                  >
                    <div className="menu-scroll relative w-full">
                      <Select.Button
                        placeholder={t.select}
                        hasError={'type' in errors}
                        className={cn(
                          'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="font-medium text-sm">
                                {selectedItem?.value ? selectedItem?.value : placeholder}
                              </p>
                              {
                                <NewIcons.ArrowDown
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
                          items.map((item, index) => {
                            const selectedTypeItem = item as unknown as {
                              id: string
                              name: string
                            }
                            return (
                              <li
                                className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                key={item.value}
                                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                                {...getItemProps({
                                  item: {
                                    id: selectedTypeItem.name,
                                    value: item.value,
                                  },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="font-semibold text-heading text-sm">
                                    {selectedTypeItem?.name}
                                  </p>
                                </div>
                              </li>
                            )
                          })
                        }
                      </Select.List>
                    </div>
                  </Select.Root>

                  {watchTypeField === 'Bloco' && (
                    <div className="w-full">
                      <Label htmlFor="type" className="font-medium text-sm" required>
                        {t4.Data.category}
                      </Label>
                      <Select.Root
                        items={
                          Object.entries(pageBlockTypes).map(([key, value]) => ({
                            name: t4[key as keyof typeof t4],
                            value,
                          })) as unknown as SelectItem[]
                        }
                        onSelectedItemChange={({ selectedItem }) => {
                          setValue('configs.category', selectedItem?.value || '')
                        }}
                      >
                        <div className="menu-scroll relative w-full">
                          <Select.Button
                            placeholder={t4.Data.category}
                            hasError={'type' in errors}
                            className={cn(
                              'mt-4 flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
                            )}
                          >
                            {({ isOpen, selectedItem, placeholder }) => {
                              const selectCategoryItem = selectedItem as unknown as {
                                name: string
                              }
                              return (
                                <>
                                  <p className="font-medium text-sm">
                                    {selectedItem ? selectCategoryItem?.name : placeholder}
                                  </p>
                                  {
                                    <NewIcons.ArrowDown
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
                              items.map((item, index) => {
                                const selectCategoryItem = item as unknown as {
                                  name: string
                                  value: string
                                }
                                return (
                                  <li
                                    className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                    key={item.value}
                                    data-state={
                                      highlightedIndex === index ? 'selected' : 'unselected'
                                    }
                                    {...getItemProps({
                                      item: {
                                        id: selectCategoryItem.name,
                                        value: item.value,
                                      },
                                      index,
                                    })}
                                  >
                                    <div className="w-full text-start">
                                      <p className="font-semibold text-heading text-sm">
                                        {selectCategoryItem.name}
                                      </p>
                                    </div>
                                  </li>
                                )
                              })
                            }
                          </Select.List>
                        </div>
                      </Select.Root>
                    </div>
                  )}
                </div>
                <div className="flex w-full flex-col gap-2">
                  <Label htmlFor="thema" className="font-medium text-sm">
                    {t.thema}
                  </Label>
                  <SearchSelect
                    filters={themes}
                    selectedSearchedFilters={selectedSearchedThemes}
                    setSelectedSearchedFilters={setSelectedSearchedThemes}
                  />
                </div>
                {/* <div className='w-full flex flex-col gap-2'>
                  <Label
                    htmlFor="color"
                    className="text-sm font-medium"
                  >
                    {t('colors')}
                  </Label>
                  <SearchSelect filters={colors} selectedSearchedFilters={selectedSearchedColors} setSelectedSearchedFilters={setSelectedSearchedColors} />
                </div> */}
                <div className="flex w-full flex-col gap-2">
                  <Label htmlFor="addElements" className="font-medium text-sm">
                    {t.addElements}
                  </Label>
                  <SearchSelect
                    filters={elements}
                    selectedSearchedFilters={selectedSearchedElements}
                    setSelectedSearchedFilters={setSelectedSearchedElements}
                  />
                </div>

                <div className="flex w-full items-center justify-between gap-6 py-3">
                  <div>
                    <Typography.Body className="w-full max-w-[45ch] text-[#374151]">
                      {t.templateFocus}
                    </Typography.Body>
                  </div>

                  <Switch
                    enabled={hasPriority}
                    onChange={(value) => {
                      setHasPriority(value)
                    }}
                  />
                </div>
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled title={t.publishedTitle} subtitle={t.publishedDescription}>
            <div className="flex w-full items-center justify-between gap-6">
              <div>
                <Typography.Body className="w-full max-w-[45ch] text-[#374151]">
                  {isTemplatePublished ? t.publishedLabelOn : t.publishedLabelOff}
                </Typography.Body>
              </div>

              <Switch
                enabled={isTemplatePublished}
                onChange={(value) => {
                  setIsTemplatePublished(value)
                }}
              />
            </div>
          </SectionBox.Assembled>
        </form>
      </div>
      <div className="flex justify-between px-6 pb-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircleFilled2 />

          <p className="font-semibold text-cap text-gray-800 leading-8">{t.completeInfo}</p>
        </div>

        <div className="flex items-center gap-8">
          <Button
            asChild
            variant="outlined"
            size="large"
            className="min-w-[166px] bg-transparent ring-0"
          >
            <Link to={`/${orgSlug}/creator/pages`}>{t.cancel}</Link>
          </Button>

          <Button
            form={FormKeys.CREATE_PAGE}
            type="submit"
            isLoading={isPendingCreateTemplate || isPendingChangeMutation || isPendingPackImage}
            disabled={isPendingCreateTemplate || isPendingChangeMutation || isPendingPackImage}
            className="flex h-12 min-w-[288px] items-center justify-center font-semibold text-sm"
          >
            {t.edit}
          </Button>
        </div>
      </div>

      <ElevioModal category={t.pages} />
    </>
  )
}
