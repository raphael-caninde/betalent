import { funnelSearchSchema, newPlatformSearchSchema } from '../model/funnel-search-schema.js'

export const getCurrentQueryParams = () => new URLSearchParams(window.location.search)

export const queryParamsToObject = (queryParams: URLSearchParams) =>
  Array.from(queryParams.entries()).reduce((acc, [key, value]) => {
    return { ...acc, [key]: value }
  }, {}) as Record<string, string>

export function getFunnelQueryParams() {
  const qs = getCurrentQueryParams()
  const parsed = funnelSearchSchema.parse(queryParamsToObject(qs))
  return {
    projectSlug: parsed.projectSlug,
    funnelPath: parsed.funnelPath,
  }
}

export function getPlatformParams() {
  const qs = getCurrentQueryParams()
  const parsed = newPlatformSearchSchema.parse(queryParamsToObject(qs))
  return {
    newPlatform: parsed.newPlatform === 'true',
  }
}
