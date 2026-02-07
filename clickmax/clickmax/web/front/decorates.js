import fp from 'fastify-plugin'
import Handlebars from 'handlebars'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toUnicode, toASCII } from 'node:punycode'

const kUrlObjectData = Symbol('kUrlObjectData')
const kConfigData = Symbol('kConfigData')
const kLoggerData = Symbol('kLoggerData')

const __dirname = dirname(fileURLToPath(import.meta.url))

let htmlTemplateV2
let notFoundTemplate
let iframeTemplate
let headDomainScriptTemplate
let bodyDomainScriptTemplate

export default fp(async(scope) => {
  scope.decorateRequest('realIp', null)
  scope.decorateRequest('trackIpData', null)
  scope.decorateRequest('shouldTrack', null)
  scope.decorateRequest('trackReferer', null)

  scope.decorateRequest('urlObject', {
    /** @param {string} url */
    setter(url) {
      const { host, pathname } = new URL(url)
      const [funnelPath, pagePath] = pathname.split('/').slice(-2)

      this[kUrlObjectData] = {
        url,
        host: toUnicode(host),
        preview: !!this.query.preview,
      }
      if (funnelPath) {
        this[kUrlObjectData].type = 'funnel'
        this[kUrlObjectData].funnelPath = funnelPath
        this[kUrlObjectData].pagePath = pagePath
      } else if (pagePath) {
        this[kUrlObjectData].type = 'pageOrCloakerOrRootFunnel'
        this[kUrlObjectData].pagePath = pagePath
      } else {
        this[kUrlObjectData].type = 'rootPath'
      }
    },
    getter() {
      return this[kUrlObjectData]
    },
  })

  scope.decorateRequest('formatUrl', function() {
    const host = toUnicode(this.headers['x-forwarded-host'] || this.headers.host)
    this.urlObject = `https://${host}${this.url.replace(/\/$/, '').split('?')[0]}`
  })

  scope.decorateRequest('formatTrack', function() {
    this.shouldTrack = ![
      'https://app.clickmax.dev',
      'https://app.clickmax.io',
      'https://app.clickmax.localhost',
      'https://old.clickmax.dev',
      'https://old.clickmax.io',
      'https://old.clickmax.localhost',
    ].includes(this.headers.referer)

    if (this.shouldTrack) {
      this.trackReferer = this.headers.referer
    }
  })

  scope.decorateRequest('formatRealIp', function() {
    const ips = this.headers['x-forwarded-ip'] || this.headers['x-forwarded-for'] || '0.0.0.0'

    this.realIp = ips.split(',')[0]
  })

  scope.decorateRequest('collectDataIp', async function() {
    let ipData
    const key = `{clickmax-site}:${this.realIp}:ip`

    const cached = await this.server.redis.get(key)
    if (cached) {
      ipData = JSON.parse(cached)
      this.logger({ country: ipData.country_code }, 'CollectDataIp | Ip data from cache')
    } else {
      const queryParams = `?access_key=${env.CLICKMAX_FRONT_IP_STACK_TOKEN}`
      const url = `${env.CLICKMAX_FRONT_IP_STACK_URL}${this.realIp}${queryParams}`
      const request = await fetch(url)

      try {
        ipData = await request.json()
        this.logger({ country: ipData.country_code }, 'CollectDataIp | Ip data from fetch')
      } catch (error) {
        ipData = {
          ip: this.realIp,
          type: 'ipv4',
          continent_code: 'SA',
          continent_name: 'South America',
          country_code: 'BR',
          country_name: 'Brazil',
          region_code: 'SP',
          region_name: 'São Paulo',
          city: 'São Paulo',
          zip: '00000-000',
          latitude: -23.0000,
          longitude: -46.0000,
          location: {
            geoname_id: 3452925,
            capital: 'Brasília',
            languages: [
              {
                code: 'pt',
                name: 'Portuguese',
                native: 'Português',
              },
            ],
            country_flag: 'https://assets.ipstack.com/flags/br.svg',
            country_flag_emoji: '🇧🇷',
            country_flag_emoji_unicode: 'U+1F1E7 U+1F1F7',
            calling_code: '55',
            is_eu: false,
          },
          time_zone: {
            id: 'America/Sao_Paulo',
            current_time: '2023-07-24T15:40:14-03:00',
            gmt_offset: -10800,
            code: '-03',
            is_daylight_saving: false,
          },
          currency: {
            code: 'BRL',
            name: 'Brazilian Real',
            plural: 'Brazilian reals',
            symbol: 'R$',
            symbol_native: 'R$',
          },
          connection: {
            asn: 100000,
            isp: 'Provedor De Internet Ltda',
          },
        }
        this.logger({ ip: this.realIp }, 'CollectDataIp | API with error')
      }

      queueMicrotask(() => {
        try {
          const TWO_DAYS = 60 * 60 * 24 * 2
          this.server.redis.set(key, JSON.stringify(ipData), 'EX', TWO_DAYS)
        } catch (error) {
          this.server.log.error(error)
        }
      })
    }

    this.trackIpData = {
      type: ipData.type,
      continent_code: ipData.continent_code,
      continent_name: ipData.continent_name,
      country_code: ipData.country_code,
      country_name: ipData.country_name,
      region_code: ipData.region_code,
      region_name: ipData.region_name,
      city: ipData.city,
      zip: ipData.zip,
      latitude: `${ipData.latitude}`,
      longitude: `${ipData.longitude}`,
    }
  })

  scope.decorateRequest('config', {
    getter() {
      return this[kConfigData]
    },
    setter([configs]) {
      if (!configs) {
        this[kConfigData] = {
          notFound: true,
        }
        return
      }

      const {
        scriptBody,
        scriptHead,
        terms,
        cookies,
        privacy,
        metaTiktok,
        metaTaboola,
        metaTwitter,
        metaFacebook,
        metaGoogleAds,
        metaPinterest,
        metaGoogleAnalytics,
        whatsapp,
        projectId,
        domainName,
        ownerId,
        domainId,
        upsellRedirectUrl,
        downsellRedirectUrl,
        affiliationHash,
        ...rest
      } = configs

      this[kConfigData] = {
        ownerId,
        projectId,
        domainId,
        upsellRedirectUrl,
        downsellRedirectUrl,
        affiliationHash,
        domain: {
          scriptBody,
          scriptHead,
          terms,
          cookies,
          privacy,
          metaTiktok,
          metaTaboola,
          metaTwitter,
          metaFacebook,
          metaGoogleAds,
          metaPinterest,
          metaGoogleAnalytics,
          whatsapp,
        },
      }

      if (domainName === `www.${this.urlObject.host}`) {
        this[kConfigData].redirectUrl = `https://www.${this.urlObject.host}${this.url}`
      } else if (rest.pageId) {
        this.setConfigPage(getPageColumns(rest, 'page'))
        if (rest.funnelId || rest.pageFunnelId) {
          this[kConfigData].funnel = {
            id: rest.funnelId || rest.pageFunnelId,
            updatedAt: rest.funnelUpdatedAt,
          }
        }
      } else if (rest.funnelId) {
        this.setConfigPage(getPageColumns(rest, 'funnelPage'))
        this[kConfigData].funnel = {
          id: rest.funnelId,
          updatedAt: rest.funnelUpdatedAt,
          pageSlug: rest.funnelPageSlug,
        }
      } else if (rest.cloakerId) {
        this[kConfigData].cloaker = {
          id: rest.cloakerId,
          blockWithoutUTM: rest.cloakerOptions.blockWithoutUTM,
          disableBackButton: rest.cloakerOptions.disableBackButton,
          disableRightClick: rest.cloakerOptions.disableRightClick,
          replaceBackButtonUrl: rest.cloakerOptions.replaceBackButtonUrl,
          disableBackButtonOriginal: rest.cloakerOptions.disableBackButtonOriginal,
          clicksToForceNeutralPageUpTo: rest.cloakerOptions.clicksToForceNeutralPageUpTo,
          fixDestinationLinkForRepeatedHits: rest.cloakerOptions.fixDestinationLinkForRepeatedHits,
          blockedOS: rest.cloakerFilters.blockedOS,
          blockedIPs: toMap(rest.cloakerFilters.blockedIPs),
          blockedBrowsers: toMap(rest.cloakerFilters.blockedBrowsers),
          blockedCountries: toMap(rest.cloakerFilters.blockedCountries),
          blockedPlatforms: toMap(rest.cloakerFilters.blockedPlatforms),
          allowed: {
            pageId: rest.adPageId,
            pageType: rest.adPageType,
            pageUrl: rest.adPageUrl,
            page: rest.adPageId ? getPageColumns(rest, 'adPage') : undefined,
          },
          blocked: {
            pageId: rest.neutralPageId,
            pageType: rest.neutralPageType,
            pageUrl: rest.neutralPageUrl,
            page: rest.neutralPageId ? getPageColumns(rest, 'neutralPage') : undefined,
          },
          updatedAt: rest.cloakerUpdatedAt,
        }
      } else {
        this[kConfigData].pageNotFound = true
      }

      if (this.method === 'POST') {
        this[kConfigData].leads = {
          formRedirectUrl: rest.formRedirectUrl,
        }
      }

      if (!this[kConfigData].pageNotFound) {
        queueMicrotask(() => {
          try {
            const ONE_WEEK = 60 * 60 * 24 * 7
            const key = `{clickmax-site}:${this.method}:${this.urlObject.url}:config`
            this.server.redis.set(key, JSON.stringify(configToJson(this[kConfigData])), 'EX', ONE_WEEK)
          } catch (error) {
            this.server.log.error(error)
          }
        })
      }
    },
  })

  scope.decorateRequest('checkConfigCache', async function() {
    const key = `{clickmax-site}:${this.method}:${this.urlObject.url}:config`
    const cached = await this.server.redis.get(key)
    if (cached) {
      this.logger({ key }, 'Config | Cached')
      this[kConfigData] = jsonToConfig(JSON.parse(cached))
      return true
    }

    return false
  })

  scope.decorateRequest('setConfigPage', function(page) {
    this[kConfigData].page = Object.assign(this[kConfigData].page || {}, page)
  })

  scope.decorateRequest('logger', function(...args) {
    if (!this[kLoggerData]) {
      this[kLoggerData] = []
    }

    if (typeof args[0] === 'string') {
      this[kLoggerData].push({ msg: args[0], timestamp: new Date() })
    } else {
      this[kLoggerData].push({ ...args[0], msg: args[1], timestamp: new Date() })
    }
  })

  scope.decorateReply('pageNotFound', function() {
    if (!notFoundTemplate) {
      notFoundTemplate = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'notFound.hbs')).toString())
    }
    const domainConfig = this.request.config?.domain

    return this.code(200).type('text/html').send(notFoundTemplate({
      scriptHead: domainConfig?.scriptHead,
      metaFacebook: domainConfig?.metaFacebook,
      metaGoogleAnalytics: domainConfig?.metaGoogleAnalytics,
      metaGoogleAds: domainConfig?.metaGoogleAds,
      metaPinterest: domainConfig?.metaPinterest,
      metaTaboola: domainConfig?.metaTaboola,
      metaTiktok: domainConfig?.metaTiktok,
      metaTwitter: domainConfig?.metaTwitter,
    }))
  })

  scope.decorateReply('iframe', function(url) {
    if (!iframeTemplate) {
      iframeTemplate = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'iframe.hbs')).toString())
    }
    const domainConfig = this.request.config.domain

    return this.code(200).type('text/html').send(iframeTemplate({
      url,
      scriptHead: domainConfig?.scriptHead,
      metaFacebook: domainConfig?.metaFacebook,
      metaGoogleAnalytics: domainConfig?.metaGoogleAnalytics,
      metaGoogleAds: domainConfig?.metaGoogleAds,
      metaPinterest: domainConfig?.metaPinterest,
      metaTaboola: domainConfig?.metaTaboola,
      metaTiktok: domainConfig?.metaTiktok,
      metaTwitter: domainConfig?.metaTwitter,
    }))
  })

  scope.decorateReply('pageBadRequest', function(url = '') {
    return this.redirect(`${url}?error=true`)
  })

  scope.decorateReply('serveV1', function({ html }, trackOptions) {
    const config = this.request.config

    if (this.request.shouldTrack) {
      this.server.clickhouse.insert({
        table: 'PageViews',
        values: {
          owner_id: config.ownerId,
          project_id: config.projectId,
          domain_id: config.domainId,
          page_id: config.page.id,
          visitor_id: this.request._cm,
          created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
        format: 'JSON',
      })
    }

    const { headDomainScripts, bodyDomainScripts } = getDomainScripts(config)

    const formattedHtml = html
      .replace(/(<\/head>)/gi, `${headDomainScripts}\n\n$1`)
      .replace(/(<\/body>)/gi, `${bodyDomainScripts}\n\n$1`)

    return this.type('text/html').send(formattedHtml)
  })

  scope.decorateReply('serveV2', function({ body, css }, trackOptions) {
    const config = this.request.config

    if (!htmlTemplateV2) {
      htmlTemplateV2 = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'v2.hbs')).toString())
    }

    if (this.request.shouldTrack) {
      this.server.clickhouse.insert({
        table: 'PageViews',
        values: {
          owner_id: config.ownerId,
          project_id: config.projectId,
          domain_id: config.domainId,
          page_id: config.page.id,
          visitor_id: this.request._cm,
          created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
        format: 'JSON',
      })
    }

    const { headDomainScripts, bodyDomainScripts } = getDomainScripts(config)

    return this.type('text/html').send(htmlTemplateV2({
      title: config.page.seoName || config.page.name,
      description: config.page.seoDescription || config.page.name,
      ogImage: this.server.s3.projects.getUrl(`${config.projectId}/${config.page.id}/og_image.png`),
      favIcon: this.server.s3.projects.getUrl(`${config.projectId}/${config.page.id}/uploads/favicon.png`),
      styleGuide: config.page.styleGuide,
      headScripts: config.page.headScripts,
      bodyScripts: config.page.bodyScripts,
      scriptPixel: config.page.scriptPixel,
      scriptGTM: config.page.scriptGTM,
      css,
      body,
      headDomainScripts,
      bodyDomainScripts,
      editorUrl: process.env.CLICKMAX_EDITOR_V2_URL,
    }))
  })

  scope.decorateReply('cloakerRedirect', function(action) {
    const config = this.request.config.cloaker[action]

    if (config.pageType === 'embed') {
      return this.iframe(config.pageUrl)
    }

    if (config.pageType === 'redirect') {
      return this.safeRedirect(config.pageUrl)
    }

    if (config.pageType === 'page') {
      this.request.setConfigPage(config.page)
      return null
    }

    return this.pageNotFound()
  })

  scope.decorateReply('block', function(reason) {
    const config = this.request.config
    if (this.request.shouldTrack) {
      this.server.clickhouse.insert({
        table: 'CloakerAccess',
        values: {
          owner_id: config.ownerId,
          project_id: config.projectId,
          domain_id: config.domainId,
          cloaker_id: config.cloaker.id,
          visitor_id: this.request._cm,
          allowed: false,
          created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
        format: 'JSON',
      })
    }

    return this.cloakerRedirect('blocked')
  })

  scope.decorateReply('allow', function() {
    const config = this.request.config
    if (this.request.shouldTrack) {
      this.server.clickhouse.insert({
        table: 'CloakerAccess',
        values: {
          owner_id: config.ownerId,
          project_id: config.projectId,
          domain_id: config.domainId,
          cloaker_id: config.cloaker.id,
          visitor_id: this.request._cm,
          allowed: true,
          created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
        format: 'JSON',
      })
    }

    return this.cloakerRedirect('allowed')
  })

  scope.decorateReply('propagated', function() {
    return this.send({ clickmax: true })
  })

  scope.decorateReply('safeRedirect', function(url, utms, buyer) {
    const { groups } = /(?<http>http(s?):\/\/)?(?<url>[^?]+)(?<params>\?.+)?/gmi.exec(url)
    const baseUrl = `${groups.http || 'http://'}${toASCII(groups.url)}`
    const existingParams = groups.params ? groups.params.substring(1) : ''
    const utmsParams = utmToString(utms)
    const buyerParams = buyerToString(buyer)

    const fullParamsArray = [existingParams, utmsParams, buyerParams].filter(Boolean)
    const fullParams = fullParamsArray.join('&')

    const encodedParameters = fullParams
      ? fullParams.split('&').map((param) => {
        const [key, value] = param.split('=')

        return `${key}=${encodeURIComponent(value)}`
      }).join('&')
      : undefined

    const fullUrl = encodedParameters ? `${baseUrl}?${encodedParameters}` : baseUrl

    return this.redirect(fullUrl)
  })

  scope.decorateReply('debugConfig', function() {
    return this.send(configToJson(this.request[kConfigData]))
  })

  scope.decorateReply('debugHeaders', function() {
    return this.send({
      ...this.request.headers,
      cookie: this.request.headers.cookie?.split('; '),
    })
  })

  scope.addHook('onSend', onSend)
  scope.setErrorHandler(onError)
})

function utmToString(utms) {
  if (!utms) {
    return ''
  }

  return [
    utms.utmSource ? `utm_source=${utms.utmSource || ''}` : undefined,
    utms.utmMedium ? `utm_medium=${utms.utmMedium || ''}` : undefined,
    utms.utmCampaign ? `utm_campaign=${utms.utmCampaign || ''}` : undefined,
    utms.utmContent ? `utm_content=${utms.utmContent || ''}` : undefined,
    utms.utmTerm ? `utm_term=${utms.utmTerm || ''}` : undefined,
  ].filter(Boolean).join('&') || ''
}

function buyerToString(buyer) {
  if (!buyer) {
    return ''
  }

  return [
    buyer.email ? `email=${buyer.email}` : undefined,
    buyer.name ? `name=${buyer.name}` : undefined,
    buyer.phone ? `phone=${buyer.phone}` : undefined,
  ].filter(Boolean).join('&') || ''
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @param {unknown} payload
 * @returns
 */
async function onSend(req, _, payload) {
  const logger = {
    id: req.id,
    url: req.urlObject?.url,
    method: req.method,
    ip: req.realIp,
    referer: req.trackReferer,
    _cm: req._cm,
    shouldTrack: req.shouldTrack,
    logs: req[kLoggerData],
  }

  if (req[kLoggerData]) {
    req.server.log.logger(logger, 'infos')
  }

  if (req.query?._cm_debug === 'logger') {
    return JSON.stringify(logger)
  }

  return payload
}

/**
 *
 * @param {import('fastify').FastifyError} error
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function onError(error, req, reply) {
  req.server.log.error(error)
  req.logger({
    message: error.message,
    name: error.name,
    stack: error.stack,
  }, 'error')

  return reply.status(200).pageNotFound()
}

/** @param {import('fastify').FastifyRequest['config']} config */
function configToJson({ cloaker, ...rest }) {
  return {
    cloaker: cloaker
      ? {
          ...cloaker,
          blockedOS: cloaker.blockedOS,
          blockedIPs: toArray(cloaker.blockedIPs),
          blockedBrowsers: toArray(cloaker.blockedBrowsers),
          blockedCountries: toArray(cloaker.blockedCountries),
          blockedPlatforms: toArray(cloaker.blockedPlatforms),
        }
      : undefined,
    ...rest,
  }
}

function jsonToConfig({ cloaker, ...rest }) {
  return {
    cloaker: cloaker
      ? {
          ...cloaker,
          blockedOS: cloaker.blockedOS,
          blockedIPs: toMap(cloaker.blockedIPs),
          blockedBrowsers: toMap(cloaker.blockedBrowsers),
          blockedCountries: toMap(cloaker.blockedCountries),
          blockedPlatforms: toMap(cloaker.blockedPlatforms),
        }
      : undefined,
    ...rest,
  }
}

/** @param {Array<string>} arr */
function toMap(arr) {
  return new Map(arr.map(value => [value, true]))
}

/** @param {Map<string, true>} map */
function toArray(map) {
  return Array.from(map, ([key]) => key)
}

function trackingCheckoutRegex() {
  const urlsToCheck = [
    'https://pay.kiwify.com.br/',
    'https://app.monetizze.com.br/checkout/',
    'http://mon.net.br/',
    'https://payment.ticto.app/',
    'https://pay.hotmart.com/',
    'https://go.hotmart.com/',
    'https://go.perfectpay.com.br/',
    'https://chk.eduzz.com/',
    'https://sun.eduzz.com/',
  ].map(string => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[0-9A-Za-z]+(?:\\?[^\'"\\s]+)?|')

  return new RegExp(urlsToCheck, 'g')
}

/** @param {import('fastify').FastifyRequest['config']} config */
function getDomainScripts(config) {
  const domainConfig = config.domain

  if (!headDomainScriptTemplate) {
    headDomainScriptTemplate = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'headDomainScript.hbs')).toString())
  }

  if (!bodyDomainScriptTemplate) {
    bodyDomainScriptTemplate = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'bodyDomainScript.hbs')).toString())
  }

  const headDomainScripts = headDomainScriptTemplate({
    disableBackButton: config?.cloaker?.disableBackButton,
    replaceBackButtonUrl: config?.cloaker?.replaceBackButtonUrl,
    disableRightClick: config?.cloaker?.disableRightClick,
    scriptHead: domainConfig?.scriptHead,
    metaFacebook: domainConfig?.metaFacebook,
    metaGoogleAnalytics: domainConfig?.metaGoogleAnalytics,
    metaGoogleAds: domainConfig?.metaGoogleAds,
    metaPinterest: domainConfig?.metaPinterest,
    metaTaboola: domainConfig?.metaTaboola,
    metaTiktok: domainConfig?.metaTiktok,
    metaTwitter: domainConfig?.metaTwitter,
    googleAnalytics: config?.page?.googleAnalytics?.trackingId,
    googleTagManager: config?.page?.googleTagManager?.trackingId,
    meta: config?.page?.meta,
  })

  const bodyDomainScripts = bodyDomainScriptTemplate({
    scriptBody: domainConfig?.scriptBody,
    modalScript: !!domainConfig?.cookies || !!domainConfig?.privacy || !!domainConfig?.terms,
    cookies: domainConfig?.cookies?.replace(/\n/g, '\\n').replace(/'/g, "\\'"),
    privacy: domainConfig?.privacy?.replace(/\n/g, '\\n').replace(/'/g, "\\'"),
    terms: domainConfig?.terms?.replace(/\n/g, '\\n').replace(/'/g, "\\'"),
    trackingCheckoutPageId: config?.page?.id,
    trackingCheckoutRegex: trackingCheckoutRegex(),
    whatsapp: config?.page?.whatsapp || domainConfig?.whatsapp,
    checkoutLink: config?.page?.checkoutLink,
    googleTagManager: config?.page?.googleTagManager?.trackingId,
    meta: config?.page?.meta,
  })

  return { headDomainScripts, bodyDomainScripts }
}

function getPageColumns(obj, prefix) {
  return {
    id: obj[`${prefix}Id`],
    editorVersion: obj[`${prefix}EditorVersion`],
    type: obj[`${prefix}Type`],
    name: obj[`${prefix}Name`],
    seoName: obj[`${prefix}SeoName`],
    seoDescription: obj[`${prefix}SeoDescription`],
    headScripts: obj[`${prefix}HeadScripts`],
    bodyScripts: obj[`${prefix}BodyScripts`],
    scriptPixel: obj[`${prefix}ScriptPixel`],
    scriptGTM: obj[`${prefix}ScriptGTM`],
    styleGuide: obj[`${prefix}StyleGuide`],
    whatsapp: obj[`${prefix}Whatsapp`],
    checkoutLink: obj[`${prefix}CheckoutLink`],
    googleAnalytics: obj[`${prefix}GoogleAnalytics`],
    googleTagManager: obj[`${prefix}GoogleTagManager`],
    meta: obj[`${prefix}Meta`],
  }
}
