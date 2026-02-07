import type { ResponseUploadDTO, ServiceOrderS3DTO } from '~/server/app/core/dto/upload'
import { handleError } from '~/server/errors/handleError'
import { storage } from '~/server/infra/storage'
import { createSignedUrlServiceOrderSchema } from '~/utils/schemas/service-order-schema'
import { v4 as uuidv4 } from 'uuid'

export default defineEventHandler<{ body: ServiceOrderS3DTO }, Promise<{ data: ResponseUploadDTO }>>(async (event) => {
  const body = await readValidatedBody(event, createSignedUrlServiceOrderSchema.parse)

  try {
    await requireAuth(event)

    const key = `${body.serviceOrderId}/${uuidv4()}`

    const uploadUrl = storage.attachment.generateSignedUrl(key, body.mimetype)

    const publicFileUrl = storage.attachment.getPublicUrl(key)

    return {
      statusCode: 201,
      data: {
        signedUrl: uploadUrl,
        url: publicFileUrl,
      },
    }
  } catch (err) {
    throw handleError(err)
  }
})
