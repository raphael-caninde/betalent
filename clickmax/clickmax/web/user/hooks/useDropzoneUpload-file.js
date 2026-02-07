import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { globalActions } from '@/store'

export function useDropzoneUploadFile ({ accept }) {
  const [progress, setProgress] = useState(0)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [data, setData] = useState(null)

  async function handleUploadFile ({ file, progressCallBack }) {
    try {
      setIsPending(true)
      setIsSuccess(false)

      const response = await globalActions.templateWorkflow.crmUploads(file)

      if (!response.isSuccess) {
        throw new Error(response.error || 'Upload failed')
      }

      setProgress(100)
      progressCallBack?.({ progress: 1 })

      setData(response.fileInfo)
      setIsSuccess(true)
    } catch (error) {
      console.error('Erro no upload:', error)
    } finally {
      setIsPending(false)
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    async onDrop (acceptedFiles) {
      const file = acceptedFiles[0]
      await handleUploadFile({ file })
    },
    accept,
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
