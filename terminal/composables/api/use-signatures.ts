interface PresignedUrlBody {
  serviceOrderId: string
  mimetype: 'image/jpeg' | 'image/svg+xml'
}

interface PresignedUrlResponse {
  signedUrl: string
  url: string
}

interface SaveSignatureBody {
  serviceOrderId: string
  employeeId: string
  url: string
  type: string
  section: string
}

interface ApiErrorResponse {
  message: string
  [key: string]: unknown
}

export const getPresignedSignatureUrl = (body: PresignedUrlBody) => {
  return $fetch<{ data: PresignedUrlResponse }>('/api/s3/signatures', {
    method: 'POST',
    body,
  })
}

export const uploadSignatureToS3 = (signedUrl: string, file: Blob) => {
  return $fetch(signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  })
}

export const saveSignatureRecord = async (body: SaveSignatureBody) => {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string | null)

  if (!slug) {
    return { success: false, error: { message: 'Slug do workspace não encontrado.' } }
  }
  const URL = `/api/${slug.value}/service-orders/signatures`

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
