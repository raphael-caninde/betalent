import { JobContract } from '@ioc:Rocketseat/Bull'
import type { Job, JobsOptions, WorkerOptions } from '@ioc:Rocketseat/Bull'

import NyckelService from 'App/Services/Nyckel/NyckelService'

export default class ProcessPendingImages implements JobContract {
  public key = 'ProcessPendingImages'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public workerOptions: WorkerOptions = { concurrency: 1 }

  public async handle(job: Job<{ imageId: number }>) {
    const { imageId } = job.data

    await Promise.all([
      (async () => {
        await NyckelService.processImage(imageId)
      })(),
      new Promise((resolve) => setTimeout(resolve, 125)),
    ])
  }
}
