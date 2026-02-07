import { getPresignedSignatureUrl, saveSignatureRecord, uploadSignatureToS3 } from '../api/use-signatures'
import { toast } from 'vue-sonner'

async function base64ToBlob(base64: string): Promise<Blob> {
  const response = await fetch(base64)
  const blob = await response.blob()
  return blob
}

export const useSignatureUpload = () => {
  const isLoading = ref(false)
  const error = ref<Error | null>(null)

  type UploadParams = {
    base64Data: string
    serviceOrderId: string
    employeeId: string
    type: string
    section: string
  }

  const uploadSignature = async (params: UploadParams) => {
    isLoading.value = true
    error.value = null

    try {
      const imageBlob = await base64ToBlob(params.base64Data)
      if (!imageBlob) throw new Error('Falha ao converter a imagem da assinatura.')

      const { data: s3Data } = await getPresignedSignatureUrl({
        serviceOrderId: params.serviceOrderId,
        mimetype: imageBlob.type as 'image/jpeg',
      })

      await uploadSignatureToS3(s3Data.signedUrl, imageBlob)

     const signature = await saveSignatureRecord({
        serviceOrderId: params.serviceOrderId,
        employeeId: params.employeeId,
        url: s3Data.url,
        type: params.type,
        section: params.section,
      })

      const signatureId = signature.data.data.id

      return { success: true, finalUrl: s3Data.url, signatureId }
    } catch (e) {
      const err = e as Error
      error.value = err

      toast.error('Ocorreu um erro ao salvar a assinatura.')
      return { success: false }
    } finally {
      isLoading.value = false
    }
  }

  return {
    uploadSignature,
    isLoading,
    error,
  }
}
