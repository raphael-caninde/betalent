import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import DuplicateContent from 'App/Jobs/DuplicateContent/DuplicateContent'
import Module from 'App/Models/Module'
import { ModuleDuplicateValidator } from 'App/Validators/moduleDuplicate/ModuleDuplicateValidator'

export default class ModuleDuplicateController {
  public async store({ response, request }: HttpContextContract) {
    const { moduleId } = await request.validate(ModuleDuplicateValidator)

    const module = await Module.query()
      .preload('contents', (contentQuery) => {
        contentQuery.preload('files')
      })
      .where('id', moduleId)
      .firstOrNotFound()

    const newModule = await Module.create({
      name: module.name ?? null,
      isFree: module.isFree ?? null,
      url: module.url ?? null,
      categoryId: module.categoryId ?? null,
      description: module.description ?? null,
      image: module.image ?? null,
      showPercentage: module.showPercentage ?? null,
    })

    module.contents.forEach(async (content) => {
      Bull.add(new DuplicateContent().key, {
        content: content,
        module: newModule,
      })
    })

    return response.ok({ module: newModule })
  }
}
