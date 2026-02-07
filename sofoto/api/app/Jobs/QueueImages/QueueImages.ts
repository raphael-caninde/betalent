import { JobContract } from '@ioc:Rocketseat/Bull'
import type { Job, JobsOptions, WorkerOptions } from '@ioc:Rocketseat/Bull'

import Image from 'App/Models/Image'
import NyckelService from 'App/Services/Nyckel/NyckelService'

export default class QueueImage implements JobContract {
  public key = 'QueueImage'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public workerOptions: WorkerOptions = { concurrency: 1 }

  public async handle(job: Job<{ imageId: number }>) {
    const { imageId } = job.data

    await Promise.all([
      (async () => {
        const image = await Image.find(imageId)

        if (!image || image.status !== 'pending') return

        image.status = 'processing'
        await image.save()

        await NyckelService.processImage(imageId)
      })(),
      new Promise((resolve) => setTimeout(resolve, 125)),
    ])
  }
}
