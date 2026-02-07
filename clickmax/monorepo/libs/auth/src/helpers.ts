import type { InternalHeadersSchema } from './options.js'

export function createInternalAuthHeaders(
  config: InternalHeadersSchema,
  ownerId: string,
  extraHeaders?: Record<string, string>,
) {
  return {
    [config.CLICKMAX_INTERNAL_HEADER]: config.CLICKMAX_INTERNAL_SECRET,
    [config.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
    ...extraHeaders,
  }
}
