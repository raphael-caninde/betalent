import Handlebars from 'handlebars'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { pagePublishConfig } from '@clickmax/config'
import smoothScrollScript from './scripts/smoothScroll.js'
import inputMaskScript from './scripts/inputMask.js'
import delayScript from './scripts/delay.js'

const ONE_WEEK = 60 * 60 * 24 * 7
const TEN_MINUTES = 60 * 10

const __dirname = dirname(fileURLToPath(import.meta.url))

let htmlTemplate

export const cluster = false

export default ({ Query, s3, redis, queues }) => {
  return async function(job) {
    const {
      projectId,
      pageId,
      pageType,
      title,
      description,
      body,
      mainCss,
      sectionCss,
      headScripts,
      bodyScripts,
      scriptPixel,
      scriptGTM,
    } = job.data

    if (!projectId) {
      throw new Error('ProjectId is required')
    }

    if (!pageId) {
      throw new Error('PageId is required')
    }

    const ogImage = s3.projects.getUrl(`${projectId}/${pageId}/og_image.png`)
    const favIcon = s3.projects.getUrl(`${projectId}/${pageId}/uploads/favicon.png`)

    const html = formatHtml({
      title,
      description,
      body,
      mainCss,
      sectionCss,
      ogImage,
      favIcon,
      headScripts,
      bodyScripts,
      smoothScrollScript,
      delayScript,
      inputMaskScript: pageType === 'Captura' && inputMaskScript,
      scriptPixel,
      scriptGTM,
    })

    await publishPageAndCache({ pageId, html })

    const screenshotKey = `{clickmax-site}:screenshot:${pageId}`
    if (!(await redis.get(screenshotKey))) {
      queues.page.add(
        'publishScreenshot',
        { pageId, projectId, html },
        pagePublishConfig,
      )
      await redis.set(screenshotKey, 'true', 'EX', TEN_MINUTES)
    }
  }

  function formatHtml(data) {
    if (!htmlTemplate) {
      htmlTemplate = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'v1.hbs')).toString())
    }

    return htmlTemplate(data)
      .replace(
        /(&quot;|")(assets|box|contentbox|contentbuilder|clickmax|uploads)\//g,
        `$1${env.CLICKMAX_WORKERS_EDITOR_URL}/$2/`,
      )
  }

  async function publishPageAndCache({ pageId, html }) {
    const [pageBuild] = await new Query({ tableName: 'PageBuilds' })
      .where({ page_id: pageId })
      .orderBy('created_at', 'DESC')
      .fetch()
      .run()

    if (pageBuild) {
      await new Query({ tableName: 'PageBuilds' })
        .where({ id: pageBuild.id })
        .update({ html })
        .run()
    } else {
      await new Query({ tableName: 'PageBuilds' })
        .insert({
          id: randomUUID(),
          page_id: pageId,
          html,
        })
        .run()
    }

    await redis.set(`{clickmax-site}:v1:${pageId}:html`, html, 'EX', ONE_WEEK)
  }
}
