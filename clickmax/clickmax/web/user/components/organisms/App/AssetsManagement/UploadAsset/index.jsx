'use client'

import { useTranslations } from 'next-intl'
import { Icons } from '@/components/atoms'
import { globalActions } from '@/store'
import { assetsActions } from '@/store/ducks/assets'
import { FileDrop } from '@/components/molecules'
import { useErrors } from '@/hooks'
import { getMetaType } from '@/utils/checkMimetype'
import { useParams } from 'next/navigation'
import { cn } from '@/utils/classnames'

export default function UploadAsset ({ viewList, selectedFolderId, projectId, className }) {
  const t = useTranslations('ProjectSetting.Assets')

  const { folderId } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleChangeFile = async (files) => {
    const file = files[0]

    if (file.size > 5000000) {
      globalActions.toast.open({ type: 'error', description: t('Upload.uploadErrorSize') })
      return
    }

    const fileType = getMetaType(file.type)

    const { isSuccess: uploadSuccess, error: uplaodError, response: uploadResponse } = await assetsActions.upload({ file })

    if (uplaodError) {
      globalActions.toast.open({ type: 'error', description: getMessage(uplaodError?.code, uplaodError?.field) })
      return
    }

    if (uploadSuccess && uploadResponse) {
      const { isSuccess, error } = await assetsActions.create({
        projectId,
        type: fileType,
        path: uploadResponse,
        name: file.name,
        size: file.size,
        ...(folderId && { folderId }),
        ...(selectedFolderId && { folderId: selectedFolderId })
      })

      if (isSuccess) {
        globalActions.toast.open({
          title: t('Upload.uploadTitle'),
          description: t('Upload.uploadSuccess'),
          type: 'success',
        })
        return
      }
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }

  return (
    <>
    {viewList
      ? (
          <FileDrop
            fileDropConfig={{
              onDrop: handleChangeFile,
            }}
            className={cn('group w-full flex h-[94px] border items-center justify-center border-gray-400 border-dashed bg-[#F8F9FA] rounded-2xl hover:border-4 hover:border-solid hover:border-gray-200 hover:bg-[#F0F2F8] hover:bg-opacity-40', className)}
          >
            <div className='flex items-center justify-center text-center'>
              <Icons.UploadIcon
                stroke="#7A8696"
                className="opacity-40 group-hover:opacity-100"
                width={27}
                height={24}
              />
              <p className="flex text-center text-xs text-gray-400 group-hover:text-gray-500 leading-[120%] -tracking-[0.06px]">
                {t('Upload.title')}
              </p>
            </div>
          </FileDrop>
        )
      : (
          <FileDrop
            fileDropConfig={{
              onDrop: handleChangeFile,
            }}
            className={cn('group w-full flex flex-col h-[344px] max-w-[304px] min-w-[304px] items-center justify-center text-center p-4 gap-4 border border-gray-400 border-dashed bg-[#F8F9FA] rounded-2xl hover:border-4 hover:border-solid hover:border-gray-200 hover:bg-[#F0F2F8] hover:bg-opacity-40', className)}
          >
            <div className='flex flex-col items-center justify-center text-center'>
              <Icons.UploadIcon
                stroke="#7A8696"
                className="opacity-40 group-hover:opacity-100"
                width={44}
                height={40}
                />
              <p className="flex text-center text-xs text-gray-400 group-hover:text-gray-500 leading-[120%] -tracking-[0.06px] max-w-[126px]">
                {t('Upload.title')}
              </p>
            </div>
          </FileDrop>
        )}
    </>
  )
}
