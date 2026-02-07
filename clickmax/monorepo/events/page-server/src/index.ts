import { event } from '@clickmax/base-events'
import { Type } from '@sinclair/typebox'

/**
 * Evento disparado quando um usuário acessa uma página
 */
export const PageServerPageAccessV1 = event('page-server.page.access.v1', {
  ownerId: Type.String(),
  projectId: Type.String(),
  pageId: Type.String(),
  visitorId: Type.String(),
})
