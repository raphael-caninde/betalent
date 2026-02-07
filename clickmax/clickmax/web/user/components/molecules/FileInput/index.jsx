'use client'

import { useEffect, useState, useRef } from 'react'
import { FileInputMessageContainer } from '../FileInputMessageContainer'
import { PreviewImageContainer } from '../PreviewImageContainer'
import { Icons } from '@/components/atoms'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { globalActions } from '@/store'
import { v4 as uuid } from 'uuid'
import { useTranslations } from 'next-intl'

export const FileInput = ({
  persistedUrl,
  errors,
  setValue,
  id = '',
  label = '',
  accept = '',
  maxSize = '',
  messageSize = '',
  resetField,
  domainId,
  description,
  urlPath,
  customClassContainerMessage
}) => {
  const [imagePreview, setImagePreview] = useState(null)
  const [fileType, setFileType] = useState(null)
  const fileRef = useRef(null)
  const t = useTranslations('Fileinput')

  useEffect(() => {
    if (persistedUrl) {
      const formatUrlAndDetermineFileType = (url) => {
        const formattedUrl = url.includes('?') ? url.split('?')[0] : url
        const fileExtension = formattedUrl.split('.').pop().toLowerCase()
        return { formattedUrl, fileExtension }
      }

      const { formattedUrl, fileExtension } = formatUrlAndDetermineFileType(persistedUrl)

      const isVideo = ['mp4', 'mov', 'avi', 'mkv'].includes(fileExtension)

      setFileType(isVideo ? 'video' : 'image')
      setImagePreview(formattedUrl)
    }
  }, [persistedUrl])

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    setValue(id, file)
    handleFile(file)
  }

  const detectFileType = (file) => {
    const mimeType = file.type
    if (mimeType.startsWith('image/')) {
      return 'image'
    } else if (mimeType.startsWith('video/')) {
      return 'video'
    }
    return 'unknown'
  }

  const handleInputChange = (e) => {
    const file = e.target.files[0]
    handleFile(file)
  }

  const handleFile = async (file) => {
    if (!file) return

    const mimeType = file.type || 'image/png'

    const fileNameParts = file.name.split('.')
    const fileExtension = fileNameParts[fileNameParts.length - 1] || 'png'
    const timestamp = Date.now()
    const filename = `${domainId || uuid()}_${description}_${timestamp}.${fileExtension}`

    const { isSuccess, response } = await membersAreaActions.generateFileUrls(filename, mimeType)

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: t('ErrorUpload'),
      })
      return
    }
    const { isSuccess: uploadSuccess } = await membersAreaActions.uploadFile(response.signedUrl, file)
    if (!uploadSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: t('ErrorUpload'),
      })
      return
    }

    setValue(urlPath, response.signedUrl)

    const previewUrl = URL.createObjectURL(file)
    const getFileType = detectFileType(file)

    setFileType(getFileType)

    setImagePreview(previewUrl)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
    resetField(id)
    setValue(urlPath, '')
    if (fileRef.current) {
      fileRef.current.value = ''
    }
  }

  const onChanValueInput = (event) => {
    handleInputChange(event)
    setValue(id, event.target.files)
  }

  return (
    <>
      <div className="flex flex-col">
        <label className="text-[#363940] text-[14px] font-medium leading-[120%] tracking-[-0.07px] mb-4">{label}</label>
        <div
          onDrop={(e) => { handleDrop(e) }}
          onDragOver={handleDragOver}
        >
          <input
            type="file"
            accept={accept}
            id={id}
            className='hidden'
            onChange={onChanValueInput}
            ref={fileRef}
          />

          {fileType === 'image' && (imagePreview) && (
             <PreviewImageContainer
              preview={imagePreview}
              id={id}
              removeImage={handleRemoveImage}
              type={fileType}
            />
          )}

          {fileType === 'video' && (imagePreview) && (
          <div className='relative'>
             <video
              src={imagePreview}
              controls
              width={295}
              height={140}
              className='rounded-[16px]'
            />
            <button
              onClick={() => handleRemoveImage()}
              className='absolute top-2 right-2 bg-black-base p-2 rounded-full cursor-pointer'
            >
                <Icons.DeleteIcon2 />
              </button>
            </div>
          )}

        {!imagePreview && (
          <FileInputMessageContainer
            messageSize={messageSize}
            maxFileSize={maxSize}
            accept={accept}
            id={id}
            customClassName={customClassContainerMessage}
            errors={errors}
          />
        )}
        </div>
      </div>

    </>
  )
}
