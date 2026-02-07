'use client'

import {
  AccordionFilter,
  RadioGroup,
  FileDrop,
  SortableList,
  SortableItem,
} from '@/components/molecules'
import { Icons, URLInput, Select, TooltipContent, Checkbox } from '@/components/atoms'
import { InputField, Button, TextArea } from '@clickmax/ui'
import { useFieldArray } from 'react-hook-form'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import { v4 as uuid } from 'uuid'
import ReactPlayer from 'react-player'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { globalActions } from '@/store'

const players = [
  {
    id: 1,
    value: 'https://www.youtube.com/watch?v=',
    name: 'https://www.youtube.com/',
  },
  {
    id: 2,
    value: 'https://vimeo.com/',
    name: 'https://vimeo.com/'
  },
]

export default function ClassBanner ({
  control,
  register,
  moduleIndex,
  setValue,
  watch,
}) {
  const t = useTranslations('CreateModules.Classes')

  const [classesDate, setClassesDate] = useState([])
  const [itemOpened, setItemOpened] = useState(null)
  const [openSections, setOpenSections] = useState({})

  const { fields: classFields, append: appendClass } = useFieldArray({
    control,
    name: `modules[${moduleIndex}].classes`,
  })

  useEffect(() => {
    const classesFromForm = watch(`modules[${moduleIndex}].classes`) || []
    const sortedClasses = [...classesFromForm].sort((a, b) => a.position - b.position)
    setClassesDate(sortedClasses)
    const updatedOpenSections = {}
    sortedClasses.forEach((classItem, index) => {
      updatedOpenSections[index] = {
        isEnableVideos: !!classItem.isEnableVideos || !!classItem.videoUrl,
        isEnableDescription: !!classItem.isEnableDescription || !!classItem.description,
        isEnableMaterial: !!classItem.isEnableMaterial || !!classItem.attachments,
      }
    })
    setOpenSections(updatedOpenSections)
  }, [watch, moduleIndex])

  const releaseOptions = [
    { id: 'releaseImmediately', title: t('releaseImmediately') },
    { id: 'releaseInDays', title: t('releaseInDays') },
  ]

  function toggleSection (classId, section) {
    setOpenSections(prev => ({
      ...prev,
      [classId]: {
        ...prev[classId],
        [section]: !prev[classId]?.[section],
      },
    }))
    const currentValue = watch(`modules[${moduleIndex}].classes[${classId}].${section}`)
    setValue(`modules[${moduleIndex}].classes[${classId}].${section}`, !currentValue)
  }

  function isSectionOpen (classId, section) {
    return openSections?.[classId]?.[section] || false
  }

  function addClassItem () {
    const currentClasses = watch(`modules[${moduleIndex}].classes`) || []
    const newDataClass = {
      title: '',
      description: '',
      videoUrl: '',
      isFree: false,
      isAvailable: true,
      availableAfter: 0,
      releaseOption: 'releaseImmediately',
      videoOrigin: 'youtube',
      isEnableVideos: false,
      isEnableDescription: false,
      isEnableMaterial: false,
      isCommentAllowed: true,
      position: currentClasses.length + 1,
    }

    appendClass(newDataClass)
    setClassesDate(prev => [...prev, newDataClass])
  }

  function updatePositions (classes) {
    return classes.map((classItem, index) => ({
      ...classItem,
      position: index + 1,
    }))
  }

  function updateClass (index, newValue) {
    const updatedClasses = [...classesDate]
    updatedClasses[index] = { ...updatedClasses[index], ...newValue }

    setClassesDate(updatedClasses)
  }

  function setClasses (classes) {
    const updatedClasses = updatePositions(classes)
    setClassesDate(updatedClasses)
    setValue(`modules[${moduleIndex}].classes`, updatedClasses)
  }

  function deleteClass (index) {
    const updatedClasses = updatePositions(
      classesDate.filter((_, classIndex) => classIndex !== index)
    )
    setClassesDate(updatedClasses)
    setValue(`modules[${moduleIndex}].classes`, updatedClasses)
  }
  function duplicateClass (index) {
    const updatedClasses = [...classesDate]

    updatedClasses.splice(index, 0, updatedClasses[index])
    const updatedPositions = updatePositions(updatedClasses)
    setClassesDate(updatedPositions)
    setValue(`modules[${moduleIndex}].classes`, updatedPositions)
  }

  const [link, setLink] = useState({ url: '', provider: 'https://www.youtube.com/watch?v=' })
  const [videoTimes, setVideoTimes] = useState({})

  const handleLink = (fieldName, value, idClass) => {
    const player = players.find(player => value.startsWith(player.value))
    if (player) {
      const currentVideoId = watch(`modules[${moduleIndex}].classes[${idClass}].videoUrl`) || ''
      const videoId = currentVideoId || value.replace(player.value, '')

      setLink({ ...link, [fieldName]: videoId, provider: player.value })
      setValue(`modules[${moduleIndex}].classes[${idClass}].videoUrl`, videoId)
      setValue(
        `modules[${moduleIndex}].classes[${idClass}].videoOrigin`,
        player.name.includes('youtube') ? 'youtube' : 'vimeo'
      )
    }
  }

  function formatTimeFromSeconds (totalSeconds) {
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
    const seconds = String(totalSeconds % 60).padStart(2, '0')

    return `${hours}:${minutes}:${seconds}`
  }

  const getVideoTimeValue = (idClass, value) => {
    const formattedValue = formatTimeFromSeconds(value)
    setVideoTimes(prev => ({ ...prev, [idClass]: formattedValue }))
  }

  function addFiles (file, idClass) {
    const currentAttachments = watch(`modules[${moduleIndex}].classes[${idClass}].attachments`) || []
    setValue(`modules[${moduleIndex}].classes[${idClass}].attachments`, [...currentAttachments, ...file])
  }

  function deleteFile (idClass, fileIndex) {
    const currentAttachments = watch(`modules[${moduleIndex}].classes[${idClass}].attachments`) || []
    const updatedAttachments = currentAttachments.filter((_, index) => index !== fileIndex)

    setValue(`modules[${moduleIndex}].classes[${idClass}].attachments`, updatedAttachments)
  }

  function deleteVideo (index) {
    const updatedClasses = [...classesDate]
    updatedClasses[index] = {
      ...updatedClasses[index],
      videoUrl: '',
      isEnableVideos: false
    }
    setClasses(updatedClasses)
  }

  const generatedVideoUrl = (idClass) => {
    const videoOrigin = watch(`modules[${moduleIndex}].classes[${idClass}].videoOrigin`) || 'youtube'
    const videoUrl = watch(`modules[${moduleIndex}].classes[${idClass}].videoUrl`)
    const player = players.find(player => player.name.toLowerCase().includes(videoOrigin.toLowerCase()))

    return player?.value + videoUrl
  }

  const generateThumbnail = async (file, idClass) => {
    if (!file) return

    const fileInput = file[0]
    const mimeType = fileInput.type || 'image/png'
    const fileNameParts = fileInput.name.split('.')
    const fileExtension = fileNameParts[fileNameParts.length - 1] || 'png'
    const timestamp = Date.now()
    const filename = `${uuid()}_${timestamp}.${fileExtension}`

    const { response, isSuccess } = await membersAreaActions.generateFileUrls(filename, mimeType)

    if (isSuccess && response.signedUrl) {
      const { isSuccess: uploadSuccess } = await membersAreaActions.uploadFile(response.signedUrl, fileInput)
      if (uploadSuccess) {
        setValue(`modules[${moduleIndex}].classes[${idClass}].thumbnailUrl`, response.finalUrl)
        return
      }

      globalActions.toast.open({
        title: t('errorThumbnail'),
        description: t('errorThumbnailDescription'),
        type: 'error',
      })
      return
    }
    globalActions.toast.open({
      title: t('errorThumbnail'),
      description: t('errorThumbnailDescription'),
      type: 'error',
    })
  }

  return (
    <>
      {classFields.length === 0
        ? (
        <Button
          variant="outlined"
          className="min-w-[289px]"
          onClick={addClassItem}
        >
          {t('btnLabelAddClass')}
        </Button>
          )
        : (
        <div className="flex flex-col w-full">
          <SortableList items={classFields} setItems={setClasses}>
            <AccordionPrimitive.Root
              className="w-full mb-4"
              type="single"
              value={itemOpened}
              onValueChange={value => setItemOpened(value)}
              collapsible
            >
              {classFields.map(({ id }, idClass) => {
                const isEnableComments = watch(`modules[${moduleIndex}].classes[${idClass}].isCommentAllowed`)
                return (
                <SortableItem
                  key={id}
                  id={id}
                  indexModule={id}
                  className="p-0 bg-gray-100"
                  styleIconDrag={'pt-[16px] pl-[16px]'}
                >
                  <AccordionFilter.AccordionItem
                    value={`item-${idClass}`}
                    key={idClass}
                    className="w-full bg-gray-100 p-4 rounded-2xl first:rounded-t-2xl last:rounded-b-2xl min-h-[47px]"
                  >
                    <AccordionFilter.AccordionTrigger className="w-full mb-0">
                      <div className="bg-[#F0F2F8] w-full flex justify-start items-center mb-0">
                        {t('class')} {classesDate?.[idClass]?.position}:{' '}
                        {classesDate?.[idClass]?.title || t('defaultNameClass')}
                      </div>
                    </AccordionFilter.AccordionTrigger>
                    <AccordionFilter.AccordionContent>
                      <div className="bg-gray-100 w-full">
                        <InputField
                          className="w-full min-h-[45px]"
                          {...register(
                            `modules[${moduleIndex}].classes[${idClass}].title`
                          )}
                          onChange={(e) => {
                            const title = e.target.value
                            updateClass(idClass, { title })
                          }}
                        />

                        <div className="w-full flex mt-2">
                        {classesDate[idClass] &&
                          <>
                            {
                            !openSections?.[idClass]?.isEnableVideos && (
                              <div
                                className="font-semibold cursor-pointer text-primary-800 mr-3"
                                onClick={() =>
                                  toggleSection(idClass, 'isEnableVideos')
                                }
                              >
                                {t('addVideo')}
                              </div>
                            )}
                          {
                            !openSections?.[idClass]?.isEnableDescription && (
                              <div
                                className="font-semibold cursor-pointer text-primary-800 mr-3"
                                onClick={() =>
                                  toggleSection(idClass, 'isEnableDescription')
                                }
                              >
                                {t('addDescription')}
                              </div>
                            )}
                          {
                            !openSections?.[idClass]?.isEnableMaterial && (
                              <div
                                className="font-semibold cursor-pointer text-primary-800"
                                onClick={() =>
                                  toggleSection(idClass, 'isEnableMaterial')
                                }
                              >
                                {t('addMaterialDownload')}
                              </div>
                            )}</>
                        }
                        </div>

                        {classesDate[idClass] &&
                          isSectionOpen(idClass, 'isEnableVideos') && (
                            <div className="flex flex-col w-full mt-4">
                              <div className="w-full mb-4">
                                <p>{t('videoClass')}</p>
                              </div>
                              <URLInput
                                value={watch(`modules[${moduleIndex}].classes[${idClass}].videoUrl`)}
                                {...register(
                                  `modules[${moduleIndex}].classes[${idClass}].videoUrl`
                                )}
                                disableFormatting
                                className="rounded-r-full shadow-none"
                                placeholder={''}
                                leftItem={
                                  <Select
                                    items={players}
                                    {...register(
                                      `modules[${moduleIndex}].classes[${idClass}].videoOrigin`
                                    )}
                                    value={link.provider}
                                    onChange={value =>
                                      handleLink('provider', value, idClass)
                                    }
                                    className="w-full flex items-center border rounded-l-full border-details-outline ring-details-outline justify-center py-2 px-[14px] bg-[#E3EDFF]"
                                  />
                                }
                                id="url-video"
                                onChange={event =>
                                  handleLink('url', event.target.value, idClass)

                                }
                              />
                              <TooltipContent
                                align='end'
                                className="border-none min-w-[56px] min-h-[52px] bg-white"
                                content={
                                  <button className='flex items-center justify-center' onClick={() => deleteVideo(idClass)}>
                                    <Icons.Trash stroke='#1D0092'/>
                                  </button>
                                }
                              >
                                <div className='h-[150px] bg-white w-full p-4 mt-4 flex flex-row'>
                                <ReactPlayer
                                  url={generatedVideoUrl(idClass)}
                                  controls
                                  width={170}
                                  height={'100%'}
                                  onDuration={secondsTotal => getVideoTimeValue(idClass, secondsTotal)}
                                />
                                <div className='flex flex-col ml-2'>
                                  <h6>{classesDate[idClass]?.title || t('defaultNameClass')}</h6>
                                  <h6>{videoTimes[idClass] || '00:00:00'}</h6>
                                </div>
                              </div>
                              </TooltipContent>
                            </div>
                        )}

                        {classesDate[idClass] &&
                         isSectionOpen(idClass, 'isEnableDescription') && (
                            <div className="flex flex-col mt-4">
                              <div className="w-full mb-4">
                                <p>{t('descriptionClass')}</p>
                              </div>
                              <TextArea
                                maxLength={160}
                                placeholder={
                                  t('descriptionPlaceholder')
                                }
                                className="min-h-[78px] w-full"
                                {...register(
                                  `modules[${moduleIndex}].classes[${idClass}].description`
                                )}
                              />
                            </div>
                        )}

                        {classesDate[idClass] &&
                          isSectionOpen(idClass, 'isEnableMaterial') && (
                            <div className="flex flex-col mt-4">
                              <div className="w-full pb-4">
                                <p>{t('materialsDownload')}</p>
                              </div>
                              <div className='flex flex-col gap-2'>
                              {watch(`modules[${moduleIndex}].classes[${idClass}].attachments`)?.length > 0 && watch(`modules[${moduleIndex}].classes[${idClass}].attachments`)?.map((file, index) => (
                              <TooltipContent
                                key={index}
                                className="border-none min-w-[56px] min-h-[52px] bg-white"
                                align='end'
                                content={
                                  <button className='flex items-center justify-center' onClick={() => deleteFile(idClass, index)}>
                                    <Icons.Trash stroke='#1D0092'/>
                                  </button>
                                }
                              >
                                  <div className='bg-[#F8F9FA] w-full p-4 rounded-lg'>
                                    <p className='text-[#1D0092] font-semibold text-sm'>{file.name}</p>
                                  </div>
                                </TooltipContent>
                              ))}
                              </div>
                                <FileDrop
                                  fileDropConfig={{
                                    onDrop: (e) => {
                                      addFiles(e, idClass)
                                    },
                                    accept: {
                                      'application/pdf': ['.pdf'],
                                      'application/zip': ['.zip', '.rar'],
                                    },
                                  }}
                                  className={cn(
                                    'w-full min-h-[113px] max-h-[113px] pb-3 bg-[#F5F7F9] flex justify-center items-end rounded-2xl',
                                    watch(`modules[${moduleIndex}].classes[${idClass}].attachments`)?.length > 0 ? 'mt-4' : ''
                                  )}
                                >
                                  <div className="w-full flex justify-center items-center flex-col">
                                    <Icons.UploadIcon
                                      size={24}
                                      width={24}
                                      className="stroke-primary-800"
                                    />
                                    <p className="text-sm font-semibold text-primary-800 text-center">
                                      {t('dragFile')}
                                    </p>
                                    <p className="text-center text-[13px] text-gray-600">
                                      {t('supportedFormats')}
                                    </p>
                                    <p className="text-center text-[13px] text-gray-600">
                                      {t('maxSize')}
                                    </p>
                                  </div>
                                </FileDrop>
                            </div>
                        )}
                        <div className='mt-5'>
                          <p className='pb-4'>{t('thumbnailLabel')}</p>
                          <div className="relative w-full">
                            {watch(`modules[${moduleIndex}].classes[${idClass}].thumbnailUrl`)
                              ? (
                              <div className="relative w-full">
                                <img
                                  src={watch(`modules[${moduleIndex}].classes[${idClass}].thumbnailUrl`)}
                                  alt="Thumbnail preview"
                                  className="object-cover rounded-2xl w-full h-[400px]"
                                />
                                <button
                                  onClick={() => {
                                    setValue(`modules[${moduleIndex}].classes[${idClass}].thumbnailUrl`, null)
                                  }}
                                  className='absolute top-2 right-2 bg-black-base p-2 rounded-full cursor-pointer'
                                >
                                  <Icons.DeleteIcon2 />
                               </button>
                              </div>
                                )
                              : (
                              <FileDrop
                                fileDropConfig={{
                                  onDrop: (e) => {
                                    generateThumbnail(e, idClass)
                                  },
                                  accept: {
                                    'image/*': ['.gif', '.jpg', '.jpeg', '.webp', '.svg'],
                                  },
                                }}
                                className={cn(
                                  'w-full min-h-[113px] max-h-[113px] pb-3 bg-[#F5F7F9] flex justify-center items-end rounded-2xl'
                                )}
                              >
                                <div className="w-full flex justify-center items-center flex-col">
                                  <Icons.UploadIcon
                                    size={24}
                                    width={24}
                                    className="stroke-primary-800"
                                  />
                                  <p className="text-sm font-semibold text-primary-800 text-center">
                                    {t('uploadImage')}
                                  </p>
                                  <p className="text-center text-[13px] text-gray-600">
                                    {t('formatSupported')}
                                  </p>
                                  <p className="text-center text-[13px] text-gray-600">
                                    {t('sizeMax')}
                                  </p>
                                </div>
                              </FileDrop>
                                )}
                          </div>
                        </div>
                        <hr className="my-3" />

                        <div className="w-full mb-4">
                          <p>{t('releaseContentLabel')}</p>
                        </div>

                        <RadioGroup
                          itens={releaseOptions}
                          value={
                            classesDate[idClass]?.releaseOption ||
                            'releaseImmediately'
                          }
                          onChange={value =>
                            updateClass(idClass, { releaseOption: value })
                          }
                          className="w-full gap-3 mb-3"
                        />

                        <div
                          className={cn(
                            'text-sm font-semibold text-black flex items-center',
                            classesDate[idClass]?.releaseOption !==
                              'releaseInDays' && 'text-gray-500'
                          )}
                        >
                          <p>{t('releaseIn')}</p>
                          <div className="min-w-[80px] mx-2">
                            <InputField
                              {...register(
                                `modules[${moduleIndex}].classes[${idClass}].availableAfter`
                              )}
                              className="min-h-[45px] min-w-[80px]"
                              disabled={
                                classesDate[idClass]?.releaseOption !==
                                'releaseInDays'
                              }
                            />
                          </div>
                          <p>{t('releaseDaysAfter')}</p>
                        </div>

                        <div className='p-4 bg-white rounded-lg flex gap-3 mt-4'>
                        <Checkbox
                        checked={!isEnableComments}
                        onCheckedChange={checked =>
                          setValue(`modules[${moduleIndex}].classes[${idClass}].isCommentAllowed`, !checked)
                       }
                        />
                        <p>{t('disableComments')}</p>
                        </div>

                        <hr className="my-4" />

                        <div className="w-full flex">
                          <div className="flex mr-3" onClick={() => duplicateClass(idClass)}>
                            <Icons.DuplicateItem />
                            <p className="text-primary-800 font-semibold ml-1">
                              {t('duplicateClass')}
                            </p>
                          </div>
                          <div className="flex" onClick={() => deleteClass(idClass)}>
                            <Icons.Trash />
                            <p className="text-red-500 font-semibold ml-1">
                              {t('removeClass')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </AccordionFilter.AccordionContent>
                  </AccordionFilter.AccordionItem>
                </SortableItem>
                )
              })}
            </AccordionPrimitive.Root>
          </SortableList>
          <Button
            variant="outlined"
            className="min-w-[px]"
            onClick={addClassItem}
          >
            {t('btnLabelAddClass')}
          </Button>
        </div>
          )}
    </>
  )
}
