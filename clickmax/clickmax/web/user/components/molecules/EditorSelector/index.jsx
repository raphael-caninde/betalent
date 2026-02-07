'use client'

import { cn } from '@/utils/classnames'
import FileDrop from '../FileDrop'
import { globalActions } from '@/store'
import { useTranslations } from 'next-intl'
import { useErrors } from '@/hooks'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { whatsAppEditorActions } from '@/store/ducks/whatsAppEditor'
import { allowedMimeTypes, maxSize } from '@/constants/BroadcastUpload'

function EditorSelector ({ icon, label, externalClassname, type }) {
  const t = useTranslations('CreateWhatsApp.Body')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const acceptedTypes = allowedMimeTypes[type]?.map(mime => `.${mime.split('/')[1]}`) ?? []

  const uploadMessageItem = async (type, files) => {
    const file = files[0]

    const isValidFile = allowedMimeTypes[type]?.includes(file?.type)
    const isWithinSizeLimit = file.size <= maxSize[type]

    if (!isValidFile && type !== 'file') {
      globalActions.toast.open({ title: t('ToastType.title'), description: t('ToastType.description'), type: 'error' })

      return
    }

    if (!isWithinSizeLimit) {
      globalActions.toast.open({ title: t('ToastSize.title'), description: t('ToastSize.description'), type: 'error' })

      return
    }

    const { isSuccess, error, fileInfo } = await whatsAppMessageActions.crmUploads(file)

    whatsAppEditorActions.create(type, fileInfo.url, fileInfo)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  if (type === 'text' || type === 'audio') {
    return (
      <button
        type='button'
        onClick={() => whatsAppEditorActions.create(type)}
        className={cn('flex flex-col w-full cursor-pointer border border-gray-300 rounded-lg py-3 items-center justify-between max-h-[60px] min-h-[60px]', externalClassname)}
      >
        {icon}
        <span className='capitalize text-black-base text-[9px] font-semibold leading-[120%] -tracking-[0.18px]'>
          {label}
        </span>
      </button>
    )
  }

  return (
    <FileDrop
      fileDropConfig={{
        onDrop: files => uploadMessageItem(type, files),
        accept: { [`${type}/*`]: acceptedTypes }
      }}
    >
      <button
        type='button'
        className={cn('flex flex-col w-full cursor-pointer border border-gray-300 rounded-lg py-3 items-center justify-between max-h-[60px] min-h-[60px]', externalClassname)}
      >
        {icon}
        <span className='capitalize text-black-base text-[9px] font-semibold leading-[120%] -tracking-[0.18px]'>
          {label}
        </span>
      </button>
    </FileDrop>
  )
}

export default EditorSelector
