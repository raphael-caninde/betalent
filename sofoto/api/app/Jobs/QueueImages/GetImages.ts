import Bull, { JobContract } from '@ioc:Rocketseat/Bull'
import type { Job, JobsOptions, WorkerOptions } from '@ioc:Rocketseat/Bull'

import Image from 'App/Models/Image'

import ProcessPendingImages from './ProcessPendingImages'

export default class GetImages implements JobContract {
  public key = 'GetImages'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public workerOptions: WorkerOptions = { concurrency: 1 }

  public async handle(job: Job<{ limit: number }>) {
    const { limit } = job.data

    const images = await Image.query()
      .select('id')
      .whereNull('confidence')
      .where('event_id', '>', '643')
      .limit(limit)

    for (const image of images) {
      Bull.add(new ProcessPendingImages().key, { imageId: image.id }, { removeOnComplete: 10000 })
    }

    return images.length
  }
}
