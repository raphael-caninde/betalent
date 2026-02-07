import Handlebars from 'handlebars'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pagePublishConfig } from '@clickmax/config'

const TWO_MINUTES = 60 * 2
const ONE_MINUTE = 60 * 1

let htmlTemplateV2

const __dirname = dirname(fileURLToPath(import.meta.url))

export const cluster = false

export default ({ Query, queues, redis, s3 }) => {
  return async(job) => {
    let {
      pageId,
      body,
      css = '.not-visible{display:none;}',
    } = job.data

    if (!pageId) {
      throw new Error('PageId is required')
    }

    const [page] = await new Query({ tableName: 'Pages' })
      .select(
        'Pages.project_id AS projectId',
        'Pages.section_css AS styleGuide',
      )
      .where({ id: pageId })
      .fetch()
      .run()

    if (!body) {
      ;[body, css] = await getBodyAndCss({ pageId, projectId: page.projectId })
    }

    await Promise.all([
      redis.set(`{clickmax-site}:v2:${pageId}:body`, body, 'EX', TWO_MINUTES),
      redis.set(`{clickmax-site}:v2:${pageId}:css`, css, 'EX', TWO_MINUTES),
    ])

    const screenshotKey = `{clickmax-site}:screenshot:${pageId}`
    if (!(await redis.get(screenshotKey))) {
      if (!htmlTemplateV2) {
        htmlTemplateV2 = Handlebars.compile(readFileSync(join(__dirname, 'templates', 'v2.hbs')).toString())
      }

      const html = htmlTemplateV2({
        styleGuide: page.styleGuide,
        css,
        body,
        editorUrl: process.env.CLICKMAX_EDITOR_V2_URL,
      })

      queues.page.add(
        'publishScreenshot',
        { pageId, projectId: page.projectId, html },
        pagePublishConfig,
      )
      await redis.set(screenshotKey, 'true', 'EX', ONE_MINUTE)
    }

    queues.page.add(
      'publishToS3',
      {
        pageId,
        projectId: page.projectId,
        body,
        css,
      },
      {
        ...pagePublishConfig,
        delay: 1000 * ONE_MINUTE,
      },
    )
  }

  async function getBodyAndCss({ pageId, projectId }) {
    let body
    let css
    const jobs = queues.page.getByKey('publishToS3')

    if (jobs) {
      const delayedJobs = await jobs.getDelayed()

      const existJobs = delayedJobs.filter(({ data }) => data.pageId === pageId)

      if (existJobs.length) {
        const data = existJobs.pop().data
        if (data) {
          body = data.body
          css = data.css
        }
      }
    }

    if (!body) {
      try {
        ;[body, css] = await Promise.all([
          s3.projects.get(`${projectId}/${pageId}/body.html`),
          s3.projects.get(`${projectId}/${pageId}/page.css`),
        ])
      } catch (error) {
        body = ''
        css = ''
      }
    }

    return [body, css]
  }
}
