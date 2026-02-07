'use client'

import { Icons, Switch, Typography } from '@/components/atoms'
import {
  SectionBox,
  Label,
  Input,
  Button,
  Select,
  Icons as NewIcons,
  Skeleton,
} from '@clickmax/ui'
import { ElevioCategories, FormKeys } from '@/constants'
import pageTypes from '@clickmax/config/pageTypes.js'
import { PageSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { useErrors } from '@/hooks'
import ExceededModal from '../../ExceededModal'
import { ElevioModal, FileDrop, SearchSelect } from '@/components/molecules'
import Link from 'next/link'
import { formatFileSize } from '@/utils/formatFileSize'
import Image from 'next/image'
import { pageFilters } from '@clickmax/config'
import pageBlockTypes from '@clickmax/config/pageBlockTypes'

export default function Body () {
  const router = useRouter()

  const {
    product: { listInternalProducts },
  } = useSnapshot(globalStore)

  const t = useTranslations('EditTemplatePage.Body')
  const t4 = useTranslations('PageBlockTypes')

  const { projectSlug, pageSlug } = useParams()

  const {
    page: { show, changePackImage, changeThumbnail, edit },
  } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(PageSchema.editTemplate),
    mode: 'all',
    values: {
      ...show.data,
      thumbnail: show.data?.imageUrl,
      packImage: show.data?.packImageUrl,
    },
  })

  const [isMainPage, setIsMainPage] = useState(false)
  const [selectedColor, setSelectedColor] = useState('#eff1f7')
  const [selectedCategory, setSelectedCategory] = useState('basic')
  const [selectedOffer, setSelectedOffer] = useState()
  const [image, setImage] = useState()
  const [imageSecondary, setImageSecondary] = useState([])
  const [isTemplatePublished, setIsTemplatePublished] = useState(false)
  const [hasPriority, setHasPriority] = useState(false)

  const [packs, setPacks] = useState([])
  const typesInit = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name,
  }))
  const types = [...typesInit, { id: 'Bloco', name: 'Bloco' }]
  const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({
    id,
    name: t(`Themes.${name}`),
  }))
  const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: t(`Elements.${name}`),
  }))

  const [selectedPack, setSelectedPack] = useState()
  const [selectedType, setSelectedType] = useState()
  const [selectedSearchedThemes, setSelectedSearchedThemes] = useState([])
  const [selectedSearchedElements, setSelectedSearchedElements] = useState([])

  const watchTypeField = watch('type')

  const handleSetCategory = (category) => {
    setSelectedCategory(category)
    setValue('category', category)
  }

  const uploadImage = async (files) => {
    if (!files.length) return

    const file = files[0]
    const imageUrl = URL.createObjectURL(file)

    setImage({ file, imageUrl })
    setValue('thumbnail', file)
  }

  const uploadImageSecondary = async (files) => {
    if (!files.length) return

    const file = files[0]
    const imageUrl = URL.createObjectURL(file)

    setImageSecondary({ file, imageUrl })
    setValue('packImage', file)
  }

  const handleSlug = (e) => {
    const slug = e.target.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/--+/g, '-')

    setValue('slug', slug)
  }

  useEffect(() => {
    if (
      selectedSearchedThemes.length > 0 ||
      selectedSearchedElements.length > 0
    ) {
      const ids = [
        ...selectedSearchedThemes.map(item => item.id),
        ...selectedSearchedElements.map(item => item.id),
      ]
      setValue('tags', ids)
    }
  }, [selectedSearchedThemes, selectedSearchedElements])

  useEffect(() => {
    ;(async () => {
      const { response: res } = await globalActions.filter.getPacks({
        projectSlug,
      })

      if (res?.data.length > 1) {
        setPacks(res.data)
      }
    })()
  }, [])

  useEffect(() => {
    if (show.data && packs) {
      setImage({ imageUrl: show.data?.imageUrl })
      setIsMainPage(show.data?.isMainPackPage)
      setSelectedCategory(show.data?.category)
      setSelectedColor(`#${show.data?.hex}`)
      setIsTemplatePublished(
        show.data?.template || show.data?.configs?.publishBlockTemplate
      )
      setHasPriority(show.data?.hasPriority)

      const selectedSearchedThemes = themes.filter(theme =>
        show.data?.tags?.includes(theme.id)
      )
      const selectedSearchedElements = elements.filter(theme =>
        show.data?.tags?.includes(theme.id)
      )
      const selectedType = types.filter(theme =>
        show.data?.type?.includes(theme.id)
      )
      const selectedPack = packs.filter(theme =>
        show.data?.packName?.includes(theme.name)
      )

      setSelectedSearchedThemes(selectedSearchedThemes)
      setSelectedSearchedElements(selectedSearchedElements)
      setSelectedType(selectedType[0]?.id)
      setSelectedPack(selectedPack[0]?.name)

      if (show.data?.packImageUrl) {
        setImageSecondary({ imageUrl: show.data?.packImageUrl })
      }
    }
  }, [show, packs])

  useEffect(() => {
    globalActions.product.listInternalProducts()
  }, [])

  const onSubmit = handleSubmit(async (payload) => {
    const { isSuccess, error } = await globalActions.page.edit({
      projectSlug,
      pageSlug,
      ...show.data,
      ...payload,
      publishTemplate: isTemplatePublished,
      hasPriority,
    })

    if (isSuccess) {
      if (image.file) {
        await globalActions.page.changeThumbnail({
          projectSlug,
          pageSlug,
          file: image.file,
        })
      }

      if (imageSecondary.file) {
        await globalActions.page.changePackImage({
          projectSlug,
          pageSlug,
          file: imageSecondary.file,
        })
      }

      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/pages`)

      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  if (show.isLoading) {
    return (
      <>
        <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
      </>
    )
  }

  return (
    <>
      <div className="pb-6 flex gap-32">
        <form
          id={FormKeys.EDIT_PAGE_TEMPLATE}
          onSubmit={onSubmit}
          className="flex flex-col gap-8 rounded-2xl w-full"
        >
          <SectionBox.Assembled
            title={t('data')}
            subtitle={t('dataDescription')}
          >
            <div className="flex w-full flex-col gap-6">
              <div className="w-full">
                <Label htmlFor="name" className="text-sm font-medium">
                  {t('name')}
                </Label>
                <Input.Field
                  id="name"
                  className="mt-4"
                  error={'name' in errors}
                  placeholder={t('namePlaceholder')}
                  {...register('name', {
                    onChange: (e) => {
                      setValue('packName', e.target.value)
                      handleSlug(e)
                      globalActions.page.setCreating()
                    },
                  })}
                />
              </div>

              <div className="w-full">
                <Label htmlFor="description" className="text-sm font-medium">
                  {t('namDescription')}
                </Label>
                <Input.Field
                  id="description"
                  className="mt-4"
                  error={'description' in errors}
                  placeholder={t('namePlaceholder')}
                  {...register('description', {
                    onChange: (e) => {
                      globalActions.page.setCreating()
                    },
                  })}
                />
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('personalize')}
            subtitle={t('personalizeDescription')}
          >
            <div className="w-full flex flex-row gap-8">
              <div className="flex w-full flex-col gap-6">
                <div className="w-full flex justify-between items-center">
                  <p>{t('mainPage')}</p>
                  <Switch
                    enabled={isMainPage}
                    disabled={packs.length === 0 || isMainPage}
                    onChange={(active) => {
                      setValue('isMainPackPage', active)
                      setIsMainPage(active)
                    }}
                  />
                </div>

                {isMainPage
                  ? (
                  <div className="w-full flex justify-between items-center">
                    <Label htmlFor="type" className="text-sm font-medium">
                      {t('color')}
                    </Label>
                    <div className="flex gap-2 items-center">
                      <input
                        id="hs-color-input"
                        title={t('colorInputTitle')}
                        type="color"
                        value={selectedColor}
                        onChange={(e) => {
                          setSelectedColor(e.target.value)
                          setValue('hex', e.target.value.replace('#', ''))
                        }}
                        className="w-6 h-6 rounded block bg-transparent cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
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
                    )
                  : (
                  <div className="w-full">
                    <Label htmlFor="type" className="text-sm font-medium">
                      {t('packPage')}
                    </Label>
                    <Select.Root
                      items={packs}
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue('packName', selectedItem.name)
                        setSelectedPack(selectedItem.name)
                        setSelectedColor(`#${selectedItem.hex}`)
                        globalActions.page.setCreating()
                      }}
                      selectedItem={{ id: selectedPack, name: selectedPack }}
                    >
                      <div className="relative menu-scroll w-full">
                        <Select.Button
                          placeholder={t('select')}
                          hasError={'packName' in errors}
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
                                  <NewIcons.ArrowDown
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
                                    <NewIcons.CheckCircle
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

                <hr className="w-full bg-gray-300" />

                {image?.file
                  ? (
                  <>
                    <div className="w-full flex gap-3 items-center justify-between">
                      <div className="flex gap-2 items-center">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <NewIcons.File width={24} height={24} />
                        </div>
                        <p className="text-sm font-medium text-black-base">
                          {image.file?.name.split('.')[0]}
                        </p>
                      </div>
                      <div className="flex gap-3 items-center">
                        <p className="text-xs font-medium text-black-base uppercase">
                          {image.file?.type.split('/').pop()}
                        </p>
                        |
                        <p className="text-xs font-medium text-black-base min-w-max">
                          {formatFileSize(image.file?.size)}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer stroke-gray-500"
                          width={16}
                          height={16}
                          onClick={() => setImage()}
                        />
                      </div>
                    </div>
                  </>
                    )
                  : (
                  <div className="w-full flex justify-between items-center">
                    <p>{t('uploadImage')}</p>
                    <FileDrop
                      fileDropConfig={{
                        onDrop: e => uploadImage(e),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className={cn(
                          'btn min-w-[164.47px]',
                          'thumbnail' in errors && 'cm-input-error'
                        )}
                        variant="outlined"
                      >
                        {t('uploadFile')}
                      </Button>
                    </FileDrop>
                  </div>
                    )}

                {imageSecondary?.file
                  ? (
                  <div className="w-full flex gap-3 items-center justify-between">
                    <div className="flex gap-2 items-center">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <NewIcons.File width={24} height={24} />
                      </div>
                      <p className="text-sm font-medium text-black-base">
                        {imageSecondary.file?.name.split('.')[0]}
                      </p>
                    </div>
                    <div className="flex gap-3 items-center">
                      <p className="text-xs font-medium text-black-base uppercase">
                        {imageSecondary.file?.type.split('/').pop()}
                      </p>
                      |
                      <p className="text-xs font-medium text-black-base min-w-max">
                        {formatFileSize(imageSecondary.file?.size)}
                      </p>
                      |
                      <Icons.Delete
                        className="cursor-pointer stroke-gray-500"
                        width={16}
                        height={16}
                        onClick={() => setImageSecondary()}
                      />
                    </div>
                  </div>
                    )
                  : (
                      isMainPage && (
                    <div className="w-full flex justify-between items-center">
                      <p>{t('uploadImageSecondary')}</p>
                      <FileDrop
                        fileDropConfig={{
                          onDrop: e => uploadImageSecondary(e),
                          accept: { 'image/*': ['.png', '.jpg'] },
                        }}
                      >
                        <Button
                          type="button"
                          className={cn(
                            'btn min-w-[164.47px]',
                            'packImage' in errors && 'cm-input-error'
                          )}
                          variant="outlined"
                        >
                          {t('uploadFile')}
                        </Button>
                      </FileDrop>
                    </div>
                      )
                    )}
              </div>

              {isMainPage
                ? (
                <div
                  className="relative w-full max-w-[256px] h-[296px] flex justify-center items-center self-stretch flex-col rounded-2xl overflow-hidden transition-opacity duration-700 ease-in-out group-hover:opacity-0 z-10 pointer-events-none"
                  style={{
                    background: `linear-gradient(to bottom, ${selectedColor}, ${selectedColor === '#eff1f7' ? '#d8dae0' : 'rgba(0, 0, 0, 1)'}`,
                  }}
                >
                  {image?.imageUrl
                    ? (
                    <Image
                      src={image.imageUrl}
                      quality={100}
                      width={226}
                      height={220}
                      priority
                      className="absolute right-[15px] bottom-0 w-[226px] h-[220px] rounded-lg bg-no-repeat shadow-box-shadow z-30 object-cover"
                    />
                      )
                    : (
                    <div className="absolute right-[15px] bottom-0 w-[226px] h-[220px] z-30 flex items-center justify-center rounded-t-lg bg-white">
                      <Icons.Plus
                        width={32}
                        height={32}
                        className="stroke-gray-300"
                      />
                    </div>
                      )}

                  {imageSecondary?.imageUrl
                    ? (
                    <Image
                      src={imageSecondary.imageUrl}
                      quality={100}
                      width={189}
                      height={150}
                      priority
                      className="absolute top-5 right-[15px] bottom-0 w-[189px] h-[150px] rounded-lg shadow-[14.242px_15.337px_14.461px_-1.096px_rgba(0,0,0,0.35)] z-20"
                    />
                      )
                    : (
                    <div className="absolute top-5 right-[15px] bottom-0 w-[189px] h-[150px] z-20 flex items-start pt-8 justify-center rounded-t-lg bg-gray-100">
                      <Icons.Plus
                        width={32}
                        height={32}
                        className="stroke-gray-300"
                      />
                    </div>
                      )}
                </div>
                  )
                : (
                <div
                  className="relative w-full max-w-[256px] h-[247px] flex justify-end items-center self-stretch flex-col rounded-2xl overflow-hidden transition-opacity duration-700 ease-in-out group-hover:opacity-0 z-10 pointer-events-none"
                  style={{
                    background: `linear-gradient(to bottom, ${selectedColor}, ${selectedColor === '#eff1f7' ? '#d8dae0' : 'rgba(0, 0, 0, 1)'}`,
                  }}
                >
                  {image?.imageUrl
                    ? (
                    <div className="w-full max-w-[226px] h-[227px] flex items-center justify-center rounded-t-lg">
                      <Image
                        src={image.imageUrl}
                        quality={100}
                        width={216}
                        height={227}
                        priority
                        className="self-stretch min-w-full min-h-full rounded-t-lg bg-no-repeat shadow-[8px_10px_7.4px_-4px_rgba(0,0,0,0.30)] z-20 object-cover"
                      />
                    </div>
                      )
                    : (
                    <div className="w-full max-w-[216px] min-h-[227px] flex items-center justify-center rounded-t-lg bg-white">
                      <Icons.Plus
                        width={32}
                        height={32}
                        className="stroke-gray-300"
                      />
                    </div>
                      )}
                </div>
                  )}
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('type')}
            subtitle={t('typeDescription')}
          >
            <div className="w-full flex flex-col gap-8">
              <div className="w-full flex justify-between bg-gray-100 rounded-full p-2">
                <button
                  type="button"
                  onClick={() => handleSetCategory('basic')}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    selectedCategory === 'basic' && 'bg-white'
                  )}
                >
                  Gratuito
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCategory('premium')}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    selectedCategory === 'premium' && 'bg-white'
                  )}
                >
                  Premium
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCategory('special')}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    selectedCategory === 'special' && 'bg-white'
                  )}
                >
                  Especial
                </button>
              </div>

              <div className="w-full flex flex-col gap-4">
                {selectedCategory === 'special' && (
                  <div className="w-full flex flex-col gap-2">
                    <Label
                      htmlFor="linkedOffer"
                      className="text-sm font-medium"
                    >
                      {t('linkedOffer')}
                    </Label>
                    <Select.Root
                      items={listInternalProducts.data}
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue('productId', selectedItem.id)
                        setSelectedOffer(selectedItem.name)
                        globalActions.page.setCreating()
                      }}
                      selectedItem={{ id: selectedOffer, value: selectedOffer }}
                    >
                      <div className="relative menu-scroll w-full">
                        <Select.Button
                          placeholder={t('select')}
                          hasError={'type' in errors}
                          className={cn(
                            'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                          )}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="text-sm font-medium">
                                  {selectedItem.value
                                    ? selectedItem?.value
                                    : placeholder}
                                </p>
                                {
                                  <NewIcons.ArrowDown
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
                                    <NewIcons.CheckCircle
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
                <div className="w-full flex flex-col gap-2">
                  <Label htmlFor="typePage" className="text-sm font-medium">
                    {t('typePage')}
                  </Label>
                  <Select.Root
                    items={types}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', selectedItem.id)
                      setSelectedType(selectedItem.id)
                      globalActions.page.setCreating()
                    }}
                    selectedItem={{ id: selectedType, value: selectedType }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('select')}
                        hasError={'type' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem.value
                                  ? selectedItem?.value
                                  : placeholder}
                              </p>
                              {
                                <NewIcons.ArrowDown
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
                                  <NewIcons.CheckCircle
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

                  {watchTypeField === 'Bloco' && (
                    <div className="w-full">
                      <Label
                        htmlFor="type"
                        className="text-sm font-medium"
                        required
                      >
                        {t4('Data.category')}
                      </Label>
                      <Select.Root
                        items={Object.entries(pageBlockTypes).map(
                          ([key, value]) => ({
                            name: t4(key),
                            value,
                          })
                        )}
                        onSelectedItemChange={({ selectedItem }) => {
                          setValue('configs.category', selectedItem.value)
                          globalActions.page.setCreating()
                        }}
                        selectedItem={
                          show?.data?.configs?.category
                            ? {
                                name: t4(show?.data?.configs?.category),
                                value: show?.data?.configs?.category,
                              }
                            : null
                        }
                      >
                        <div className="relative menu-scroll w-full">
                          <Select.Button
                            placeholder={t4('Data.category')}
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
                                    <NewIcons.ArrowDown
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
                                      item: {
                                        id: item.name,
                                        value: item.value,
                                      },
                                      index,
                                    })}
                                  >
                                    <div className="w-full text-start">
                                      <p className="text-heading text-sm font-semibold">
                                        {item.name}
                                      </p>
                                    </div>
                                    {item.active && (
                                      <NewIcons.CheckCircle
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
                </div>
                <div className="w-full flex flex-col gap-2">
                  <Label htmlFor="thema" className="text-sm font-medium">
                    {t('thema')}
                  </Label>
                  <SearchSelect
                    filters={themes}
                    selectedSearchedFilters={selectedSearchedThemes}
                    setSelectedSearchedFilters={setSelectedSearchedThemes}
                  />
                </div>
                <div className="w-full flex flex-col gap-2">
                  <Label htmlFor="addElements" className="text-sm font-medium">
                    {t('addElements')}
                  </Label>
                  <SearchSelect
                    filters={elements}
                    selectedSearchedFilters={selectedSearchedElements}
                    setSelectedSearchedFilters={setSelectedSearchedElements}
                  />
                </div>
                <div className="w-full justify-between items-center flex gap-6 py-3">
                  <div>
                    <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
                      {t('templateFocus')}
                    </Typography.Body>
                  </div>

                  <Switch
                    enabled={hasPriority}
                    onChange={(value) => {
                      setHasPriority(value)
                      globalActions.page.setEdited()
                    }}
                  />
                </div>
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('publishedTitle')}
            subtitle={t('publishedDescription')}
          >
            <div className="w-full justify-between items-center flex gap-6">
              <div>
                <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
                  {isTemplatePublished
                    ? t('publishedLabelOn')
                    : t('publishedLabelOff')}
                </Typography.Body>
              </div>

              <Switch
                enabled={isTemplatePublished}
                onChange={(value) => {
                  setIsTemplatePublished(value)
                  globalActions.page.setEdited()
                }}
              />
            </div>
          </SectionBox.Assembled>
        </form>
      </div>
      <div className="flex justify-between pb-6 px-6">
        <div className="flex gap-2 items-center">
          <Icons.CheckCircleFilled2 />

          <p className="leading-8 text-cap font-semibold text-gray-800">
            {t('completeInfo')}
          </p>
        </div>

        <div className="flex items-center gap-8">
          <Button
            asChild
            variant="outlined"
            size="large"
            className="min-w-[166px] bg-transparent ring-0 text-primary-800"
          >
            <Link href={`/projects/${projectSlug}/pages`}>{t('cancel')}</Link>
          </Button>

          <Button
            form={FormKeys.EDIT_PAGE_TEMPLATE}
            type="submit"
            disabled={
              changePackImage.isLoading ||
              changeThumbnail.isLoading ||
              edit.isLoading
            }
            isLoading={
              changePackImage.isLoading ||
              changeThumbnail.isLoading ||
              edit.isLoading
            }
            className="h-12 min-w-[288px] text-sm font-semibold flex justify-center items-center"
          >
            {t('edit')}
          </Button>
        </div>
      </div>

      <ElevioModal category={t('pages')} categoryId={ElevioCategories.PAGE} />

      <ExceededModal />
    </>
  )
}
