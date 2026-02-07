import { useState } from 'react'
import type { Accept } from 'react-dropzone'
import { useDropzone } from 'react-dropzone'
import { type UploadMutationProps, useUploadFileMutation } from '@/services/crm/use-crm-mutation'

interface useDropzoneUploadFileProps {
  accept?: Accept
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  minSize?: number
}

export function useDropzoneUploadFile({
  multiple = false,
  accept,
  maxFiles,
  maxSize,
  minSize,
}: useDropzoneUploadFileProps) {
  const [progress, setProgress] = useState<number>(0)

  const { isSuccess, isPending, data, mutateAsync: uploadFile } = useUploadFileMutation()

  // const { t } = useLocalTranslation('dropzone.error')

  async function handleUploadFile({ file, progressCallBack }: UploadMutationProps) {
    await uploadFile({
      file,
      progressCallBack(progressEvent) {
        setProgress(Math.round((progressEvent?.progress || 0) * 100))
        progressCallBack?.(progressEvent)
      },
    })
  }

  const { getRootProps, getInputProps } = useDropzone({
    async onDrop(acceptedFiles, exceptions) {
      const file = acceptedFiles[0]!
      const exception = exceptions[0]

      if (exception) {
        const [error] = exception.errors
        console.error(error)
        return
      }

      await handleUploadFile({ file })
    },
    accept,
    multiple,
    maxFiles,
    maxSize,
    minSize,
  })

  return {
    progress,
    isSuccess,
    isPending,
    data,
    getRootProps,
    getInputProps,
    uploadFile: handleUploadFile,
  }
}
