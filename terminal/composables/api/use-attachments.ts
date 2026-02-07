import type { ApiErrorResponse } from '~/types/service-order'

interface PresignedUrlBody {
  filename: string
  mimetype: string
  serviceOrderId: string
}

interface PresignedUrlResponse {
  signedUrl: string
  url: string
  expirationDate: string
}

interface SaveAttachmentBody {
  serviceOrderId: string
  url: string
  expirationDate: string | undefined
  type: string
  section: 'ANEXOS DA OPERAÇÃO' | 'ANEXOS A SEREM UTILIZADOS'
}

export const getPresignedAttachmentUrl = (body: PresignedUrlBody) => {
  return $fetch<{ data: PresignedUrlResponse }>('/api/s3/attachments', {
    method: 'POST',
    body,
  })
}

export const uploadFileToS3 = (signedUrl: string, file: File) => {
  let url = signedUrl.replace('-website-', '.')
  if (url.includes('amazonaws.com')) {
    url = url.replace('http://', 'https://')
  }
  return $fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  })
}

export const saveAttachmentRecord = async (body: SaveAttachmentBody) => {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string | null)

  if (!slug.value) {
    return { success: false, error: { message: 'Slug do workspace não encontrado.' } }
  }

  const URL = `/api/${slug.value}/service-orders/attachments`

  try {
    const response = await $fetch(URL, {
      method: 'POST',
      body,
    })
    return { success: true, data: response }
  } catch (error) {
    const apiError = (error as { data: ApiErrorResponse }).data
    return { success: false, error: apiError }
  }
}

export const RemoveAttachmentInService = async (attachmentId: string) => {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string | null)

  if (!slug.value) {
    return { success: false, error: { message: 'Slug do workspace não encontrado.' } }
  }

  const URL = `/api/${slug.value}/service-orders/attachments/${attachmentId}`

  try {
    const respose = await $fetch(URL, {
      method: 'DELETE',
    })
    return { success: true, data: respose }
  } catch (error) {
    const apiError = (error as { data: ApiErrorResponse }).data
    return { success: false, error: apiError }
  }
}
