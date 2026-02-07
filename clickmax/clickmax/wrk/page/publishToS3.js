export const cluster = false

export default ({ Query, queues, s3 }) => {
  return async(job) => {
    const {
      pageId,
      projectId,
      body,
      css,
    } = job.data

    if (!pageId) {
      throw new Error('PageId is required')
    }

    if (!projectId) {
      throw new Error('ProjectId is required')
    }

    if (await haveOtherJobs(job)) {
      return { message: 'job already exists' }
    }

    const pageFolder = `${projectId}/${pageId}`

    await Promise.all([
      s3.projects.upload(`${pageFolder}/body.html`, body || ' ', { ContentType: 'text/html' }),
      s3.projects.upload(`${pageFolder}/page.css`, css || ' ', { ContentType: 'text/css' }),
    ])

    await new Query({ tableName: 'Pages' })
      .where({ id: pageId })
      .update({ published: true })
      .run()
  }

  async function haveOtherJobs(job) {
    const [queue, name] = job.name.split(':')
    const jobs = queues[queue].getByKey(name)

    if (jobs) {
      const delayedJobs = await jobs.getDelayed()

      const existJobs = delayedJobs
        .filter(({ data }) => data.pageId === job.data.pageId)

      if (existJobs.length) {
        return true
      }
    }

    return false
  }
}
