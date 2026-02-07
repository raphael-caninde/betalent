'use client'

import { Button, Input, Select, Label, Icons, SectionBox } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { funnelFilters } from '@clickmax/config'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import Link from 'next/link'
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS as cssDndKit } from '@dnd-kit/utilities'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'

import { ElevioModal, FileDrop } from '@/components/molecules'
import { ElevioCategories, FormKeys, Modals } from '@/constants'
import { globalStore, globalActions } from '@/store'
import { formatPath } from '@/utils/formatters'
import { formatFileSize } from '@/utils/formatFileSize'
import { FunnelSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import {
  ErrorText,
  Switch,
  Typography,
  Icons as AtomIcons,
} from '@/components/atoms'
import FileModal from '../FileModal'

function SortableVideoItem ({ video, selectVideoToEdit, removeVideo }) {
  const {
    setNodeRef,
    transform,
    transition,
    listeners,
    attributes,
    isDragging,
  } = useSortable({ id: video.id })

  const style = {
    transform: cssDndKit.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex w-full items-center gap-5 self-stretch"
    >
      <div className="cursor-pointer" {...listeners}>
        <AtomIcons.ParagraphSpacing />
      </div>

      <div className="flex p-4 w-full items-start rounded-2xl border border-gray-200 bg-white">
        <div className="w-full flex items-center gap-4 self-stretch">
          <div className="flex p-[9px] items-center justify-between bg-gray-100 rounded-lg min-w-11 min-h-11">
            <AtomIcons.Video stroke="#1D0092" />
          </div>

          <div className="flex w-full justify-between items-center self-stretch">
            <div className="flex flex-col justify-center items-start gap-2">
              <p className="text-black-base text-sm font-medium leading-[120%] -tracking-[0.07px]">
                {video?.title}
              </p>
            </div>

            <div className="flex justify-end items-start gap-[9px] self-stretch">
              <AtomIcons.Edit
                onClick={() => selectVideoToEdit(video)}
                className="cursor-pointer stroke-gray-500"
                width={16}
                height={16}
              />

              <AtomIcons.Delete
                onClick={() => removeVideo(video?.id)}
                width={16}
                height={16}
                className="cursor-pointer stroke-gray-500"
              />
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

function VideoSortableList ({
  videos,
  setVideos,
  selectVideoToEdit,
  removeVideo,
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    })
  )

  const handleDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) {
      const activeIndex = videos.findIndex(video => video.id === active.id)
      const overIndex = videos.findIndex(video => video.id === over.id)

      const reorderedVideos = arrayMove(videos, activeIndex, overIndex)

      const updatedVideos = reorderedVideos.map((video, index) => ({
        ...video,
        id: index + 1,
      }))

      setVideos(updatedVideos)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis]}
    >
      <SortableContext
        items={videos.map(video => video.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="flex flex-col w-full gap-5">
          {videos.map(video => (
            <SortableVideoItem
              key={video.id}
              video={video}
              selectVideoToEdit={selectVideoToEdit}
              removeVideo={removeVideo}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

export default function Body ({ insideModal }) {
  const t = useTranslations('CreateTemplateFunnel.Body')
  const t2 = useTranslations('CreateFunnel.Data')
  const t3 = useTranslations('FunnelDefinitions.Data')
  const errorMessages = useTranslations('Error')

  const timestamp = new Date().getTime()

  const router = useRouter()
  const { projectSlug, funnelPath } = useParams()

  const { getMessage } = useErrors(errorMessages)

  const {
    funnel: {
      show,
      changeThumb: { loading },
    },
    filter,
    user,
  } = useSnapshot(globalStore)
  const {
    product: { listInternalProducts },
  } = useSnapshot(globalStore)

  const filters = Object.entries(funnelFilters).map(([category, types]) => ({
    category,
    types,
  }))

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.create),
    mode: 'all',
  })

  console.log('errors', errors)

  const planCategory = watch('category')
  const productId = watch('productId')
  const type = watch('type')
  const steps = watch('steps')
  const showVideos = watch('showVideos')
  const statusChecked = watch('active')
  const templateChecked = watch('publishTemplate')

  const selectedProduct =
    productId && listInternalProducts.data.length > 0
      ? listInternalProducts.data.find(product => product.id === productId)
        .name
      : undefined

  let initialCategory = filters.find(filter =>
    Object.keys(filter.types).includes(type)
  )?.category

  const initialVideoEmptyState = { title: '', url: '' }

  const [selectedCategory, setSelectedCategory] = useState()
  const [domainItem, setDomainItem] = useState(undefined)
  const [image, setImage] = useState()
  const [selectedVideoToEdit, setSelectedVideoToEdit] = useState(
    initialVideoEmptyState
  )
  const [videos, setVideos] = useState([])

  const getTypesByCategory = (category) => {
    const selectedFilter = filters.find(
      filter => filter.category === category
    )

    if (!selectedFilter) return []

    return Object.entries(selectedFilter.types).map(([key, value]) => ({
      id: key,
      name: value,
    }))
  }

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)

    setValue('path', inputPathFormatted)
  }

  const handleChangeFile = async (files) => {
    if (!files.length) return

    const file = files[0]
    const imageUrl = URL.createObjectURL(file)

    setImage({ file, imageUrl })
    setValue('thumbnail', file)
  }

  const selectVideo = (video) => {
    setVideos((prevVideos) => {
      const videoId =
        prevVideos.length > 0 ? prevVideos[prevVideos.length - 1].id + 1 : 1
      const videoWithId = { ...video, id: videoId }
      const updatedVideos = [...prevVideos, videoWithId]
      return updatedVideos
    })
    setValue('videos', videos)
  }

  const removeVideo = (videoId) => {
    setVideos(prevVideos =>
      prevVideos.filter(video => video.id !== videoId)
    )
    setValue('videos', videos)
  }

  const selectVideoToEdit = (video) => {
    setSelectedVideoToEdit(video)
    globalActions.modal.open({
      id: Modals.FUNNEL_VIDEO,
      info: { functionType: 'edit' },
    })
  }

  const editVideo = (video) => {
    setVideos(prevVideos =>
      prevVideos.map(prevVideo =>
        prevVideo.id === selectedVideoToEdit.id ? video : prevVideo
      )
    )
    setValue('videos', videos)
    setSelectedVideoToEdit(initialVideoEmptyState)
  }

  const onSubmit = handleSubmit(async (payload) => {
    if (image && image.file) {
      const { finalUrl } = await globalActions.funnel.changeThumb({
        projectSlug,
        funnelPath,
        file: image.file,
      })
      setValue('thumbnail', finalUrl)
    }

    const thumbnail = watch('thumbnail')

    const { isSuccess, error } = await globalActions.funnel.edit({
      projectSlug,
      funnelPath,
      ...show.data,
      ...payload,
      ...(thumbnail && { thumbnail }),
      ...(videos && videos.length > 0 && { videos }),
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t3('Toast.title'),
        description: t3('Toast.description'),
        type: 'success',
      })

      if (insideModal) {
        globalActions.modal.close()

        if (payload.path !== show.data.path) {
          router.push(
            `/projects/${projectSlug}/funnels/${payload.path}/editor`
          )

          return
        }

        globalActions.funnel.show({ projectSlug, funnelPath })

        return
      }

      router.push(`/projects/${projectSlug}/funnels`)

      return
    }

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
  })

  useEffect(() => {
    globalActions.filter.getDomains({ projectSlug })
  }, [projectSlug])

  useEffect(() => {
    globalActions.product.listInternalProducts()
  }, [])

  useEffect(() => {
    if (show.data) {
      setValue('name', show.data.name)
      setValue('description', show.data.description)
      setValue('domainId', show.data.domainId)
      setValue('originalDomainId', show.data.domainId)
      setValue('path', show.data.path)
      setValue('originalSlug', show.data.path)
      setValue('active', show.data.active)
      setValue('publishTemplate', show.data.template)
      setValue('category', show.data.category || 'basic')
      setValue('type', show.data.type)
      setValue(
        'productId',
        show.data.productIds ? show.data.productIds[0] : null
      )
      setValue('steps', show.data.steps)
      setValue('showVideos', show.data.showVideos)
      setDomainItem({
        value: show.data?.domainId,
        name: show.data?.domainName,
      })

      if (
        show.data.imageUrl &&
        !show.data.imageUrl.includes('placeholder.png')
      ) {
        setImage({
          imageUrl: `${show.data.imageUrl}?preventCache=${timestamp}`,
        })
      }

      if (
        show.data.videos &&
        show.data.videos.length > 0 &&
        show.data.videos.every(video => video !== null)
      ) {
        setVideos(show.data.videos)
      }
    }
  }, [show.data])

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={onSubmit}
      id={FormKeys.EDIT_FUNNEL}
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
                  handleInputPathChange(e)
                  globalActions.funnel.setEdited()
                },
              })}
            />

            {errors?.name?.message && (
              <div className="absolute top-full lef-0">
                <ErrorText>{errorMessages(errors.name?.message)}</ErrorText>
              </div>
            )}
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
                  globalActions.funnel.setEdited()
                },
              })}
            />
          </div>

          {errors?.description?.message && (
            <div className="absolute top-full lef-0">
              <ErrorText>
                {errorMessages(errors.description?.message)}
              </ErrorText>
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      {user.profile?.template && (
        <div className="flex flex-col w-full gap-8">
          <SectionBox.Assembled
            title={t('CategorySection.title')}
            subtitle={t('CategorySection.description')}
          >
            <div className="w-full flex flex-col gap-8">
              <div className="w-full flex justify-between bg-gray-100 rounded-full p-2">
                <button
                  type="button"
                  onClick={() => {
                    setValue('category', 'basic')
                    setValue('productId', null)
                  }}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    planCategory === 'basic' && 'bg-white'
                  )}
                >
                  {t('CategorySection.free')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setValue('category', 'premium')
                    setValue('productId', null)
                  }}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    planCategory === 'premium' && 'bg-white'
                  )}
                >
                  {t('CategorySection.premium')}
                </button>

                <button
                  type="button"
                  onClick={() => setValue('category', 'special')}
                  className={cn(
                    'min-w-[221px] py-4 flex justify-center items-center rounded-full',
                    planCategory === 'special' && 'bg-white'
                  )}
                >
                  {t('CategorySection.special')}
                </button>
              </div>

              <div className="w-full flex flex-col gap-4">
                {planCategory === 'special' && (
                  <div className="w-full flex flex-col gap-2">
                    <Label className="text-sm font-medium">
                      {t('CategorySection.offerInput')}
                    </Label>

                    <Select.Root
                      items={listInternalProducts.data}
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue('productId', selectedItem.id)
                        globalActions.funnel.setEdited()
                      }}
                      selectedItem={{
                        id: selectedProduct,
                        value: selectedProduct,
                      }}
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
                                  {selectedItem.value
                                    ? selectedItem?.value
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
                )}

                <div className="w-full flex flex-col gap-2">
                  <Label className="text-sm font-medium">
                    {t('CategorySection.categoryInput')}
                  </Label>

                  <Select.Root
                    items={filters}
                    onSelectedItemChange={({ selectedItem }) => {
                      initialCategory = undefined
                      setSelectedCategory(selectedItem.category)
                      setValue('type', undefined)
                      globalActions.funnel.setEdited()
                    }}
                    selectedItem={{
                      id: initialCategory || selectedCategory,
                      value: initialCategory || selectedCategory,
                    }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('CategorySection.categoryPlaceholder')}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem.value
                                  ? t(
                                      `CategorySection.Categories.${selectedItem?.value}`
                                  )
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
                                  item: {
                                    id: item.category,
                                    value: item.value,
                                  },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {t(
                                      `CategorySection.Categories.${item.category}`
                                    )}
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

                {(initialCategory || selectedCategory) && (
                  <div className="w-full flex flex-col gap-2">
                    <Label className="text-sm font-medium">
                      {t('CategorySection.typeInput')}
                    </Label>

                    <Select.Root
                      items={getTypesByCategory(
                        initialCategory || selectedCategory
                      )}
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue('type', selectedItem.id)
                        globalActions.funnel.setEdited()
                      }}
                      selectedItem={{ id: type, value: type }}
                    >
                      <div className="relative menu-scroll w-full">
                        <Select.Button
                          placeholder={t('CategorySection.typePlaceholder')}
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
                                    ? t(
                                        `CategorySection.Types.${selectedItem?.id}`
                                    )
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
                )}

                <div className="w-full flex flex-col gap-2">
                  <Label className="text-sm font-medium">
                    {t('CategorySection.stepsInput')}
                  </Label>

                  <Select.Root
                    items={Array.from({ length: 16 }, (_, i) => ({
                      id: i + 1,
                      value: i + 1,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('steps', selectedItem.id)
                      globalActions.funnel.setEdited()
                    }}
                    selectedItem={{ id: steps, value: steps }}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('CategorySection.stepsPlaceholder')}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem.value ? steps : placeholder}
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

                <hr className="w-full bg-gray-300" />

                <FileDrop
                  disabled={!!loading}
                  fileDropConfig={{
                    onDrop: handleChangeFile,
                    accept: { 'image/*': ['.png', '.jpeg', '.jpg', '.svg'] },
                  }}
                  className={cn(
                    'flex w-full items-center justify-center self-stretch rounded-2xl cursor-pointer',
                    !image?.imageUrl && 'py-8 px-[57px] bg-gray-base'
                  )}
                >
                  {image?.imageUrl
                    ? (
                    <Image
                      src={image.imageUrl}
                      width={500}
                      height={398}
                      priority
                      className="flex w-full rounded-2xl"
                    />
                      )
                    : (
                    <div className="flex flex-col w-full items-center gap-6 self-stretch">
                      <AtomIcons.Image stroke="#1D0092" />

                      <p className="text-primary-800 text-center text-sm font-semibold leading-[140%] -tracking-[0.28px]">
                        {t('CategorySection.imageInputTitle')}
                      </p>

                      <p className="text-gray-600 text-center text-xs font-medium leading-[140%]">
                        {t('CategorySection.imageInputDescription')}
                      </p>
                    </div>
                      )}
                </FileDrop>

                {image?.file && (
                  <>
                    <div className="w-full flex gap-3 items-center justify-between">
                      <div className="flex gap-2 items-center">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Icons.File width={24} height={24} />
                        </div>

                        <p className="text-sm font-medium text-black-base">
                          {image.file?.name.split('.')[0]}
                        </p>
                      </div>

                      <div className="flex gap-3 items-center">
                        <p className="text-xs font-medium text-black-base uppercase">
                          {image.file?.type.split('/').pop()}
                        </p>

                        <div className="w-[1px] h-3 bg-gray-300" />

                        <p className="text-xs font-medium text-black-base min-w-max">
                          {formatFileSize(image.file?.size)}
                        </p>

                        <div className="w-[1px] h-3 bg-gray-300" />

                        <Icons.Delete
                          className="cursor-pointer stroke-gray-500"
                          width={16}
                          height={16}
                          onClick={() => setImage()}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('TutorialSection.title')}
            subtitle={t('TutorialSection.description')}
          >
            <div className="flex w-full flex-col gap-8">
              <div className="w-full flex justify-between items-center">
                <p>{t('TutorialSection.showVideoInput')}</p>

                <Switch
                  enabled={showVideos}
                  onChange={value => setValue('showVideos', value)}
                />
              </div>

              <div
                onClick={() =>
                  globalActions.modal.open({
                    id: Modals.FUNNEL_VIDEO,
                    info: { functionType: 'upload' },
                  })
                }
                className="flex w-full py-8 px-[57px] items-center justify-center self-stretch rounded-2xl bg-gray-base cursor-pointer"
              >
                <div className="flex flex-col w-full items-center gap-6 self-stretch">
                  <AtomIcons.Video stroke="#1D0092" />
                  <p className="text-primary-800 text-center text-sm font-semibold leading-[140%] -tracking-[0.28px]">
                    {t('TutorialSection.videoInput')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col w-full">
                {videos && videos?.length > 0 && (
                  <div className="flex flex-col w-full items-start gap-5 self-stretch">
                    <p className="text-black-base text-sm font-semibold leading-[140%] -tracking-[0.28px]">
                      {t('TutorialSection.uploadsTitle')}
                    </p>

                    <p className="text-gray-600 text-xs font-medium leading-[140%]">
                      {t('TutorialSection.uploadsDescription')}
                    </p>

                    <VideoSortableList
                      videos={videos}
                      setVideos={setVideos}
                      selectVideoToEdit={selectVideoToEdit}
                      removeVideo={removeVideo}
                    />
                  </div>
                )}
              </div>
            </div>
          </SectionBox.Assembled>
        </div>
      )}

      <SectionBox.Assembled
        title={t3('pathLabel')}
        subtitle={t3('pathPlaceholder')}
      >
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="font-medium text-sm -tracking-[0.07px] leading-[120%]"
              required
            >
              {t3('domainLabel')}
            </Label>
            <Select.Root
              {...register('domainId')}
              items={filter.domains}
              onSelectedItemChange={({ selectedItem }) => {
                setValue('domainId', selectedItem?.value)
                setDomainItem(selectedItem)
                globalActions.funnel.setEdited()
              }}
              selectedItem={domainItem}
            >
              <div className="relative menu-scroll flex-1">
                <Select.Button
                  {...register('domainId')}
                  placeholder={t3('domainLabel')}
                  hasError={'domainId' in errors}
                  className={cn(
                    'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                  )}
                >
                  {({ isOpen, selectedItem }) => (
                    <>
                      <p className="text-sm font-normal">
                        {(selectedItem && selectedItem?.name) || t3('domainLabel')}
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
                  )}
                </Select.Button>
                <Select.List className="bg-white border rounded-lg max-h-[250px] p-0">
                  {({ highlightedIndex, getItemProps, items }) => (
                    <>
                      {items.map((item, index) => (
                        <li
                          className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                          key={item.id}
                          data-state={
                            highlightedIndex === index
                              ? 'selected'
                              : 'unselected'
                          }
                          {...getItemProps({
                            item: {
                              id: item.id,
                              value: item.value,
                              name: item.name,
                            },
                            index,
                          })}
                        >
                          <div className="w-full text-start">
                            <p className="text-heading text-base font-semibold">
                              {item?.name}
                            </p>
                          </div>
                        </li>
                      ))}
                    </>
                  )}
                </Select.List>
                {errors?.domainId?.message && (
                  <div className="absolute top-full lef-0">
                    <ErrorText>{t2(errors.domainId?.message)}</ErrorText>
                  </div>
                )}
              </div>
            </Select.Root>
          </div>

          <div className="relative flex flex-col gap-4">
            <Label
              className="font-medium text-sm -tracking-[0.07px] leading-[120%]"
              required
            >
              {t3('pathLabel')}
            </Label>
            <div className="flex">
              <Input.Adornment
                className="rounded-r-none rounded-l-[32px] border-r-0 px-4 bg-white"
                error={'path' in errors}
              >
                <AtomIcons.BarTab width={18} height={18} />
              </Input.Adornment>
              <Input.Field
                {...register('path')}
                error={'path' in errors}
                className="rounded-l-none shadow-none"
                placeholder={t3('urlLabel')}
                id="path"
                onChange={() => {
                  globalActions.funnel.setEdited()
                }}
              />
            </div>
            {errors?.path?.message && (
              <div className="absolute top-full lef-0">
                <ErrorText>{t2(errors.path?.message)}</ErrorText>
              </div>
            )}
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={t3('status')}
        subtitle={t3('statusDescription')}
      >
        <div className="w-full justify-between items-center flex gap-6">
          <div>
            <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
              {statusChecked ? t3('active') : t3('inactive')}
            </Typography.Body>
          </div>
          <Switch
            enabled={statusChecked ?? true}
            defaultValue={true}
            onChange={(value) => {
              setValue('active', value)
              globalActions.funnel.setEdited()
            }}
          />
        </div>
      </SectionBox.Assembled>

      {user.profile?.template && (
        <>
          <SectionBox.Assembled
            title={t3('publishedTitle')}
            subtitle={t3('publishedDescription')}
          >
            <div className="w-full justify-between items-center flex gap-6">
              <div>
                <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
                  {templateChecked
                    ? t3('publishedSuccess')
                    : t3('publishedFail')}
                </Typography.Body>
              </div>
              <Switch
                enabled={templateChecked ?? true}
                defaultValue={true}
                onChange={(value) => {
                  setValue('publishTemplate', value)
                  globalActions.funnel.setEdited()
                }}
              />
            </div>
          </SectionBox.Assembled>
        </>
      )}

      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('completeInfo')}
          </Typography.Body>
        </div>

        <div className="flex items-center justify-end gap-6">
          <Link href={`/projects/${projectSlug}/funnels`}>
            <Button size="large" variant="outlined">
              {t('backButton')}
            </Button>
          </Link>
          <Button
            size="large"
            type="submit"
            disabled={!!Object.keys(errors)?.length}
          >
            {t('saveButton')}
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <ElevioModal category="Funil" categoryId={ElevioCategories.FUNNEL} />
      </div>

      <FileModal
        selectVideo={selectVideo}
        editVideo={editVideo}
        videoToEdit={selectedVideoToEdit}
      />
    </form>
  )
}
