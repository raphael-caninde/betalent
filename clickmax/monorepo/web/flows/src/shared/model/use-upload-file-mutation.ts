import { useMutation } from '@tanstack/react-query'
import type { AxiosProgressEvent } from 'axios'
import axios from 'axios'
import { crmRepository } from '../api/crm-repository'

export interface UploadMutationProps {
  file: File
  progressCallBack?: (progressEvent: AxiosProgressEvent) => void
}

export function useUploadFileMutation() {
  return useMutation({
    mutationFn: async ({ file, progressCallBack }: UploadMutationProps) => {
      const signedUrlData = await crmRepository.generateCrmUploadUrl({
        mimetype: file.type,
      })

      const response = await axios.put(signedUrlData.urlToUpload, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          progressCallBack?.(progressEvent)
        },
      })

      const fileInfo = {
        url: signedUrlData.url,
        size: file.size,
        type: file.type,
        name: file.name,
      }

      if (response.status === 200) {
        return fileInfo
      }

      throw new Error('File upload failed')
    },
    mutationKey: ['upload-file'],
  })
}
