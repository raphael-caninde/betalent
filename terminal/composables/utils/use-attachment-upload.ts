import { getPresignedAttachmentUrl, uploadFileToS3, saveAttachmentRecord } from '~/composables/api/use-attachments'
import { toast } from 'vue-sonner'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'

export const useFileUpload = () => {
  const isLoading = ref(false)
  const error = ref<Error | null>(null)
  const progress = ref(0)

  type UploadParams = {
    file: File
    serviceOrderId: string
    expirationDate: string
    type: string
    section: 'ANEXOS DA OPERAÇÃO' | 'ANEXOS A SEREM UTILIZADOS'
  }

  const uploadFile = async (params: UploadParams) => {
    isLoading.value = true
    error.value = null
    progress.value = 0

    try {
      const { file, serviceOrderId, expirationDate, type, section } = params

      const today = new Date()
      // Permitir mínimo de 7 ou 30 dias conforme tipo

      if (type !== AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C && type !== AttachmentTypeEnum.LISTA_DE_VERIFICACOES) {
        const minDays = type === AttachmentTypeEnum.AST ? 7 : 30
        const minExpirationDate = new Date(today.setDate(today.getDate() + minDays))
        const providedExpirationDate = new Date(expirationDate)

        minExpirationDate.setHours(0, 0, 0, 0)
        providedExpirationDate.setHours(0, 0, 0, 0)

        if (providedExpirationDate < minExpirationDate) {
          toast.error(`A data de expiração deve ser superior a ${minDays} dias a partir de hoje!`)
          isLoading.value = false
          return { success: false }
        }
    }

      const { data: s3Data } = await getPresignedAttachmentUrl({
        filename: file.name,
        mimetype: file.type,
        serviceOrderId,
      })

      await uploadFileToS3(s3Data.signedUrl, file)

      const finalExpirationDate = expirationDate ? expirationDate : undefined // para os casos que não precisam de expirationDate

      const saveResult = await saveAttachmentRecord({
        serviceOrderId,
        url: s3Data.url,
        expirationDate: finalExpirationDate,
        section: section,
        type: type,
      })

      if (!saveResult.success) {
        throw new Error(saveResult.error?.message || 'Falha ao salvar o registro do anexo.')
      }

      toast.success('Upload de anexo concluído com sucesso!')
      return { success: true, finalUrl: s3Data.url }
    } catch (e: unknown) {
      console.error('ERRO NO PROCESSO DE UPLOAD DE ANEXO:', e)
      error.value = e as Error
      console.log(e)
      toast.error('Erro ao fazer upload do arquivo. Tente novamente.')
      return { success: false }
    } finally {
      isLoading.value = false
    }
  }

  return {
    uploadFile,
    isLoading,
    error,
    progress,
  }
}
