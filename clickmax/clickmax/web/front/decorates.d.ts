import { FastifyPluginCallback } from 'fastify'
import { createDispatcher } from './events'
import { NodeClickHouseClient } from '@clickhouse/client/dist/client'

type Decorate = FastifyPluginCallback<decorate.DecorateOptions>

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: ReturnType<typeof createDispatcher>
    clickhouse: NodeClickHouseClient
  }

  interface FastifyRequest {
    realIp: string
    trackIpData: {
      type: string
      continent_code: string
      continent_name: string
      country_code: string
      country_name: string
      region_code: string
      region_name: string
      city: string
      zip: string
      latitude: string
      longitude: string
    }
    shouldTrack: boolean
    trackReferer: string
    urlObject: {
      url: string
      host: string
      preview: boolean
    } & (
      | {
        type: 'funnel'
        funnelPath: string
        pagePath: string
      }
      | {
        type: 'pageOrCloakerOrRootFunnel'
        pagePath: string
      }
      | {
        type: 'rootPath'
      }
    )
    formatUrl: () => void
    formatTrack: () => void
    formatRealIp: () => void
    collectDataIp: () => Promise<void>
    config: {
      domain: {
        scriptHead?: string
        scriptBody?: string
        metaFacebook?: string
        metaGoogleAnalytics?: string
        metaGoogleAds?: string
        metaPinterest?: string
        metaTaboola?: string
        metaTiktok?: string
        metaTwitter?: string
        cookies?: string
        privacy?: string
        terms?: string
        whatsapp?: {
          number: string
          message: string
          iconUrl: string
          position: string
        }
      }
      projectId: string
      ownerId: string
      domainId: string
      upsellRedirectUrl: string
      downsellRedirectUrl: string
      page?: {
        id: string
        editorVersion: 'broken' | 'v1' | 'v2'
        name: string
        type: string
        seoName: string
        seoDescription: string
        favIconUrl: string
        headScripts: string
        bodyScripts: string
        styleGuide: string
        redis: {
          body: string
          css: string
        }
        s3: {
          body: string
          css: string
        }
        whatsapp?: {
          number: string
          message: string
          iconUrl: string
          position: string
        }
        checkoutLink: string
      }
      cloaker?: {
        id: string
        blockWithoutUTM: boolean
        disableBackButton: boolean
        disableRightClick: boolean
        replaceBackButtonUrl: string
        disableBackButtonOriginal: boolean
        clicksToForceNeutralPageUpTo: number
        fixDestinationLinkForRepeatedHits: boolean
        blockedOS: Array<string>
        blockedIPs: Map<string, true>
        blockedBrowsers: Map<string, true>
        blockedCountries: Map<string, true>
        blockedPlatforms: Map<string, true>
        allowed: {
          pageType: "page"
          pageId: string
          page: {
            editorVersion: 'broken' | 'v1' | 'v2'
            name: string
            seoName: string
            seoDescription: string
            favIconUrl: string
            headScripts: string
            bodyScripts: string
            whatsapp?: {
              number: string
              message: string
              iconUrl: string
              position: string
            }
            checkoutLink: string
          }
        } | {
          pageType: "redirect" | "embed"
          pageUrl: string
        }
        blocked: {
          pageType: "page"
          pageId: string
          page: {
            editorVersion: 'broken' | 'v1' | 'v2'
            name: string
            seoName: string
            seoDescription: string
            favIconUrl: string
            headScripts: string
            bodyScripts: string
            whatsapp?: {
              number: string
              message: string
              iconUrl: string
              position: string
            }
            checkoutLink: string
          }
        } | {
          pageType: "redirect" | "embed"
          pageUrl: string
        }
      }
      leads?: {
        formRedirectUrl: string
      }
      notFound?: boolean
      redirectUrl?: string
    }
    checkConfigCache: () => Promise<boolean>
    setConfigPage: (pageId: string) => void
    logger: {
      (msg: string): void
      (obj: Record<unknown, unknown>, msg?: string): void
    }
  }

  interface FastifyReply {
    pageNotFound: () => this
    iframe: (url: string) => this
    pageBadRequest: (url: string) => this
    serveV1: (
      htmlParams: {
        html: string
      },
      trackOptions: {
        from: string
      }
    ) => this
    serveV2: (
      htmlParams: {
        body: string
        css: string
      },
      trackOptions: {
        from: string
      }
    ) => this
    cloakerRedirect: (action: "blocked" | "allowed") => this
    block: (reason: string) => this
    allow: () => this
    propagated: () => this
    safeRedirect: (url: string,
      utms?: {
        utmSource: string | undefined
        utmMedium: string | undefined
        utmCampaign: string | undefined
        utmTerm: string | undefined
        utmContent: string | undefined
      } | undefined,
      buyer?: {
        email: string
        name: string
        phone: string
      }) => this
    debugConfig: () => this
    debugHeaders: () => this
  }
}

declare namespace decorate {
  export interface DecorateOptions { }

  export const decorate: Decorate
  export { decorate as default }
}

declare function decorate(...params: Parameters<Decorate>): ReturnType<Decorate>

export = decorate
