import { test, expect, beforeAll, beforeEach, afterAll, describe } from 'vitest'
import { getServer } from '../index.js'
import Spy from './helpers/spy.js'
import { randomUUID } from 'node:crypto'
import querystring from 'node:querystring'

let app
const ip = '100.100.100.1'

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
  await app.listen()
})

beforeEach(async() => {
  app.spy.restore().mock()

  await app.redis.set(`{clickmax-site}:${ip}:ip`, JSON.stringify(app.mocks.ipData(ip)))
})

afterAll(async() => {
  await app.close()
})

describe('debug', () => {
  test('should return the headers', async() => {
    await new app.PageServer()
      .access({ domain: 'domain.com', route: '/?_cm_debug=headers' })
      .addHeader('User-Agent', 'my Custom UA')
      .assertJson({
        host: 'localhost:80',
        'sec-fetch-dest': 'document',
        'user-agent': 'my Custom UA',
        'x-forwarded-for': ip,
        'x-forwarded-host': 'domain.com',
      })
  })

  test('should return the configs', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedBrowsers: ['Chrome'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: `/${cloaker.route}?_cm_debug=config` }))
      .assertJson(({ project, user }) => ({
        projectId: project.id,
        ownerId: user.id,
        cloaker: {
          blockWithoutUTM: false,
          disableBackButton: false,
          disableRightClick: false,
          replaceBackButtonUrl: '',
          disableBackButtonOriginal: false,
          clicksToForceNeutralPageUpTo: 0,
          fixDestinationLinkForRepeatedHits: false,
          blockedOS: [],
          blockedIPs: [],
          blockedBrowsers: ['Chrome'],
          blockedCountries: [],
          blockedPlatforms: [],
          allowed: {
            pageId: null,
            pageType: 'redirect',
            pageUrl: 'http://clickmax.site/ad',
          },
          blocked: {
            pageId: null,
            pageType: 'redirect',
            pageUrl: 'http://clickmax.site/neutral',
          },
          updatedAt: expect.anything(),
        },
        domain: {
          scriptBody: null,
          scriptHead: null,
          terms: null,
          cookies: null,
          privacy: null,
          metaTiktok: null,
          metaTaboola: null,
          metaTwitter: null,
          metaFacebook: null,
          metaGoogleAds: null,
          metaPinterest: null,
          metaGoogleAnalytics: null,
          whatsapp: null,
        },
      }))
  })

  test('should return the logger', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, page }) => ({ domain: domain.name, route: `/${page.slug}?_cm_debug=logger` }))
      .assertJson(({ page }) => ({
        id: expect.anything(),
        method: 'GET',
        url: expect.anything(),
        ip,
        _cm: expect.anything(),
        shouldTrack: true,
        logs: [
          {
            msg: 'Prepare | Started',
            timestamp: expect.anything(),
          },
          {
            country: 'BR',
            msg: 'CollectDataIp | Ip data from cache',
            timestamp: expect.anything(),
          },
          {
            msg: 'Config | Page, Cloaker or Root funnel detected',
            timestamp: expect.anything(),
          },
          {
            bodyKey: `{clickmax-site}:v2:${page.id}:body`,
            cssKey: `{clickmax-site}:v2:${page.id}:css`,
            msg: 'Page V2 | Served from S3',
            timestamp: expect.anything(),
          },
        ],
      }))
  })
})

describe('development page', () => {
  test('should return development page when domain is not found', async() => {
    await new app.PageServer()
      .access({ domain: 'domain.com', route: '/not-found' })
      .assertBody('Página em desenvolvimento')
  })

  test('should return development page when page is not found', async() => {
    await new app.PageServer()
      .createBase()
      .access(({ domain }) => ({ domain: domain.name, route: '/not-found' }))
      .assertBody('Página em desenvolvimento')
  })
})

describe('json', () => {
  test('should return domain is propagated', async() => {
    await new app.PageServer()
      .access({ domain: 'domain.com', route: '?isPropagated=clickmax' })
      .assertBody('{"clickmax":true}')
  })

  test('should return body with param redirect_link', async() => {
    await new app.PageServer()
      .access({ domain: 'domain.com', route: '/?redirect_link=domain.com/redirect' })
      .assertJson({ url: 'domain.com/redirect' })
  })
})

describe('html', () => {
  test('should return empty for image', async() => {
    await new app.PageServer()
      .access({ domain: 'domain.com', route: '/image' })
      .addHeader('sec-fetch-dest', 'image')
      .assertBody('')
  })

  test('should return a single page from cache', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, page }) => ({ domain: domain.name, route: page.slug }))
      .assertBody('Minha página HTML')
  })

  test('should return a page when domain have ASCII symbols', async() => {
    await new app.PageServer()
      .createBase({ domain: { name: `www.dõmàín-${randomUUID()}.com` } })
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, page }) => ({ domain: domain.name, route: page.slug }))
      .assertBody('Minha página HTML')
  })

  test('should return a single page from s3', async() => {
    app.s3.projects.get.mockReturnValue('Minha página HTML')
    await new app.PageServer()
      .createBase()
      .createPage()
      .access(({ domain, page }) => ({ domain: domain.name, route: page.slug }))
      .assertBody('Minha página HTML')
  })

  test('should return a root domain page', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name, route: '/' }))
      .assertBody('Minha página HTML')
  })

  test('should return ad page from cloaker', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .createCloaker(({ page }) => ({
        ad_page_type: 'page',
        ad_page_url: null,
        ad_page_id: page.id,
      }))
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertBody('Minha página HTML')
  })

  test('should return ad iframe from cloaker', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        ad_page_type: 'embed',
        ad_page_url: 'https://domain.com/embed',
        ad_page_id: null,
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertBody('<iframe src="https://domain.com/embed"></iframe>')
  })

  test('should return a root funnel page', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .createFunnel()
      .createFunnelNode()
      .setRootFunnel()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, funnel }) => ({ domain: domain.name, route: funnel.path }))
      .assertBody('Minha página HTML')
  })

  test('should return a funnel page', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .createFunnel()
      .createFunnelNode()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, funnel, page }) => ({ domain: domain.name, route: `${funnel.path}/${page.slug}` }))
      .assertBody('Minha página HTML')
  })

  test('should disable right click', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .createCloaker(({ page }) => ({
        ad_page_type: 'page',
        ad_page_url: null,
        ad_page_id: page.id,
        options: { disableRightClick: true },
      }))
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertBody("document.addEventListener('contextmenu', event => event.preventDefault());")
  })

  test('should replace back button url', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .createCloaker(({ page }) => ({
        ad_page_type: 'page',
        ad_page_url: null,
        ad_page_id: page.id,
        options: { replaceBackButtonUrl: 'https://google.com' },
      }))
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertBody('location.replace("https://google.com");')
  })

  test('should disable back button', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .createCloaker(({ page }) => ({
        ad_page_type: 'page',
        ad_page_url: null,
        ad_page_id: page.id,
        options: { disableBackButton: true },
      }))
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertBody('history.go(1);')
  })

  test('should return metatags', async() => {
    await new app.PageServer()
      .createBase({
        domain: {
          options: { metaFacebook: '<meta metaFacebook/>' },
        },
      })
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, page }) => ({ domain: domain.name, route: page.slug }))
      .assertBody('<meta metaFacebook/>')
  })

  test('should return domain scripts', async() => {
    await new app.PageServer()
      .createBase({
        domain: {
          options: { scripts: '<script>script</script>' },
        },
      })
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .access(({ domain, page }) => ({ domain: domain.name, route: page.slug }))
      .assertBody('<script>script</script>')
  })
})

describe('redirect', () => {
  test('should redirect to www domain', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name.replace('www.', ''), route: '/' }))
      .assertRedirect(({ domain }) => `https://${domain.name}/`)
  })

  test('should redirect to ad page', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        ad_page_type: 'redirect',
        ad_page_url: 'http://clickmax.site/ad',
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/ad')
  })

  test('should redirect to neutral page when do not have utm', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        options: {
          blockWithoutUTM: true,
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when ip is blocked', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedIPs: [ip],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when country is blocked', async() => {
    app.spy.restore()
    app.spy.fetch.mockReturnValue(app.mocks.ipData(ip))

    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedCountries: ['BR'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when OS is blocked, regex validation', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedOS: ['windows'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .addHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36')
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when OS is blocked, string validation', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedOS: ['macOS'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .addHeader('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.9; rv:43.0) Gecko/20100101 Firefox/43.0 SeaMonkey/8650')
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when OS is blocked, function validation', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedOS: ['linux'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .addHeader('User-Agent', 'Mozilla/5.0 (X11; U; Linux x86_64; en-US; rv:1.9.0.14) Gecko/2009090217 Ubuntu/9.04 (jaunty) Firefox/52.7.3')
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when browser is blocked', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedBrowsers: ['Chrome'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when platform is blocked', async() => {
    await new app.PageServer()
      .createBase()
      .createCloaker({
        filters: {
          blockedPlatforms: ['Slack'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .addHeader('User-Agent', 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)')
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to neutral page when not hit views', async() => {
    app.spy.redisAnalytics.call.mockReturnValueOnce([[null, 5]])

    await new app.PageServer()
      .createBase()
      .createCloaker({
        options: {
          clicksToForceNeutralPageUpTo: 10,
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/neutral')
  })

  test('should redirect to ad page when hit views', async() => {
    app.spy.redisAnalytics.call.mockReturnValueOnce([[null, 15]])

    await new app.PageServer()
      .createBase()
      .createCloaker({
        options: {
          clicksToForceNeutralPageUpTo: 10,
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .assertRedirect('http://clickmax.site/ad')
  })

  test('should redirect to ad page when repeated hits', async() => {
    const { domain, cloaker } = await new app.PageServer()
      .createBase()
      .createCloaker({
        options: {
          fixDestinationLinkForRepeatedHits: true,
        },
        filters: {
          blockedOS: ['macOS'],
        },
      })
      .access(({ domain, cloaker }) => ({ domain: domain.name, route: cloaker.route }))
      .addHeader('Cookie', '_cm=19948dbc63af139e568cedae334a2c1c3e352380a57e1c28ccb96fa31cd0f95c;')
      .assertRedirect('http://clickmax.site/ad')

    await new app.PageServer()
      .access({ domain: domain.name, route: cloaker.route })
      .addHeader('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.9; rv:43.0) Gecko/20100101 Firefox/43.0 SeaMonkey/8650')
      .addHeader('Cookie', '_cm=19948dbc63af139e568cedae334a2c1c3e352380a57e1c28ccb96fa31cd0f95c;')
      .assertRedirect('http://clickmax.site/ad')
  })

  test('should redirect to page configured after lead created', async() => {
    await new app.PageServer()
      .createBase()
      .createPage({
        configs: { formRedirectUrl: 'https://localhost:3002/redirect' },
      })
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name, route: '/' }))
      .addHeader('Content-Type', 'application/x-www-form-urlencoded')
      .post(querystring.stringify({
        name: 'lead',
        email: 'email@gmail.com',
        telephone: '123456789',
      }))
      .assertRedirect('https://localhost:3002/redirect')
  })

  test('should redirect to query param after lead created', async() => {
    await new app.PageServer()
      .createBase()
      .createPage()
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name, route: '/?redirect_link=https://localhost:3002/redirect' }))
      .addHeader('Content-Type', 'application/x-www-form-urlencoded')
      .post(querystring.stringify({
        fullName: 'lead',
        email: 'email@gmail.com',
        telephone: '123456789',
      }))
      .assertRedirect('https://localhost:3002/redirect')
  })

  test('should redirect to query error when lead was not create', async() => {
    await new app.PageServer()
      .createBase()
      .createPage({
        configs: { formRedirectUrl: 'https://localhost:3002/redirect' },
      })
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name, route: '/?query=1' }))
      .addHeader('Content-Type', 'application/x-www-form-urlencoded')
      .post(querystring.stringify({
        fullName: 'lead',
      }))
      .assertRedirect('https://localhost:3002/redirect?error=true')
  })

  test('should redirect when domain have ASCII symbols', async() => {
    await new app.PageServer()
      .createBase()
      .createPage({
        configs: { formRedirectUrl: 'https://dõmàín.com/redirect' },
      })
      .setPageCache({ body: 'Minha página HTML' })
      .setRootDomain()
      .access(({ domain }) => ({ domain: domain.name, route: '/' }))
      .addHeader('Content-Type', 'application/x-www-form-urlencoded')
      .post(querystring.stringify({
        name: 'lead',
        email: 'email@gmail.com',
        telephone: '123456789',
      }))
      .assertRedirect('https://xn--dmn-bla9d1b.com/redirect')
  })
})
