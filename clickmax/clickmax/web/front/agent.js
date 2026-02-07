import fp from 'fastify-plugin'
import platforms from '@clickmax/config/platforms.js'
import UAParser from 'ua-parser-js'

export default fp(async function(scope) {
  const kCached = Symbol('kCached')
  const kAgent = Symbol('kAgent')
  const kPlatform = Symbol('kPlatform')

  class UserAgent {
    constructor(ua) {
      this[kPlatform] = null
      this[kAgent] = new UAParser(ua).getResult()

      if (this[kAgent].browser.name === 'Mobile Safari') {
        this.browser = 'Safari'
      } else {
        this.browser = this[kAgent].browser.name
      }
      this.system = this[kAgent].os.name
    }

    get platform() {
      if (this[kPlatform]) {
        return this[kPlatform]
      }
      // Só fazer o parsing da plataforma se acessado
      this[kPlatform] = detectPlatform(this[kAgent].ua)
      return this[kPlatform]
    }
  }

  scope.decorateRequest('agent', {
    getter() {
      if (this[kCached]) {
        return this[kCached]
      }

      const ua = this.headers['user-agent']

      this[kCached] = new UserAgent(ua)
      return this[kCached]
    },
  })

  function detectPlatform(ua) {
    for (const [platform, matcher] of Object.entries(platforms)) {
      if (matcher.test(ua)) {
        return platform
      }
    }
  }

  scope.decorateRequest('country', {
    getter() {
      return this.trackIpData?.country_code || this.headers['cf-ipcountry'] || 'unknown'
    },
  })
})
