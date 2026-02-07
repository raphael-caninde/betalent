import { chromium } from 'playwright'

export const cluster = false

let browser
let context

export default ({ s3, Query }) => {
  return async(job) => {
    const {
      pageId,
      projectId,
      html,
    } = job.data

    if (!projectId) {
      throw new Error('ProjectId is required')
    }

    if (!pageId) {
      throw new Error('PageId is required')
    }

    if (!browser) {
      browser = await chromium.launch({ headless: true })
    }

    if (!context) {
      context = await browser.newContext()
    }

    const page = await context.newPage()

    try {
      await page.setContent(html, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })

      const contentWidth = await page.evaluate(() => {
        return document.documentElement.scrollWidth
      })

      await page.setViewportSize({
        height: Math.ceil(contentWidth * (4 / 3)),
        width: contentWidth,
      })

      const screenshotBuffer = await page.screenshot({ type: 'png' })
      await page.close()
      const screenshotKey = `${projectId}/${pageId}/thumbnail.png`

      await s3.projects.upload(screenshotKey, screenshotBuffer, { ContentType: 'image/png' })

      await s3.projects.invalidateFiles({ paths: [screenshotKey] })
    } catch (error) {
      await page.close()

      throw error
    }
  }
}
