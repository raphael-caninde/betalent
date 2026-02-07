import { httpErrors } from '@fastify/sensible'
import mime from 'mime-types'

/**
 * Recebe um mime type ou extensão de arquivo e retorna a extenção correta
 */
export function getFileExtension(mimetype: string) {
  const contentType = mime.contentType(mimetype)

  if (!contentType) {
    throw httpErrors.badRequest('Invalid file extension')
  }

  const extension = mime.extension(contentType)

  if (!extension) {
    throw httpErrors.badRequest('Invalid file extension')
  }

  return extension
}
