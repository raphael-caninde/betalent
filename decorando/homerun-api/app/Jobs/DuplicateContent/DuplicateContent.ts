import { JobContract } from '@ioc:Rocketseat/Bull'
import Content from 'App/Models/Content'
import Module from 'App/Models/Module'

/*
|--------------------------------------------------------------------------
| Job setup
|--------------------------------------------------------------------------
|
| This is the basic setup for creating a job, but you can override
| some settings.
|
| You can get more details by looking at the bullmq documentation.
| https://docs.bullmq.io/
*/

export default class DuplicateContent implements JobContract {
  public key = 'DuplicateContent'

  public async handle(job: { data: { content: Content; module: Module } }) {
    const {
      data: { content, module },
    } = job

    const newContent = await Content.create({
      moduleId: module.id,
      name: content.name ?? null,
      description: content.description ?? null,
      day: content.day ?? null,
      expirationDate: content.expirationDate ?? null,
      position: content.position ?? null,
    })

    const fileIds = content.files.map((contentFile) => {
      return contentFile.id
    })

    newContent.related('files').sync(fileIds)
  }
}
