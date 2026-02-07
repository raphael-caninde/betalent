import { pagePublishConfig } from '@clickmax/config'

export const cluster = false

export default ({ queues, Query }) => {
  return async function(job) {
    const { pageIds } = job.data

    if (pageIds.length) {
      const pages = await new Query({ tableName: 'Pages' })
        .select(
          'id',
          'project_id',
          'domain_id',
          'slug',
          'body',
          'type',
          'name',
          'seo_name',
          'seo_description',
          'main_css',
          'section_css',
          'script',
          'configs',
          'editor_version',
        )
        .whereIn('id', pageIds)
        .fetchAll()
        .run()

      await Promise.all(
        pages.map(async(page) => {
          if (page.editor_version === 'v2') {
            await queues.page.add('publishV2', {
              pageId: page.id,
            },
            pagePublishConfig,
            )
          } else {
            await queues.page.add('publish', {
              projectId: page.project_id,
              pageId: page.id,
              pageType: page.type,
              title: page.seo_name || page.name,
              description: page.seo_description || page.name,
              body: page.body,
              mainCss: page.main_css,
              sectionCss: page.section_css,
              headScripts: page.configs?.scriptHead,
              bodyScripts: page.script,
              scriptPixel: page.configs?.scriptPixel,
              scriptGTM: page.configs?.scriptGTM,
            },
            pagePublishConfig,
            )
          }
        }),
      )
    }
  }
}
