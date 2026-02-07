import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Library from 'App/Models/Library'
import LibraryFile from 'App/Models/LibraryFile'
import Drive from '@ioc:Adonis/Core/Drive'
import { LibraryFilesPaginateValidator } from 'App/Validators/libraryFiles/LibraryFilesValidator'
import { slugify } from 'App/utils/Slugify'

export default class LibraryFilesController {
  public async index({ response, request }: HttpContextContract) {
    const { search, page } = await request.validate(LibraryFilesPaginateValidator)

    const library = await Library.query()
      .select('id', 'name')
      .preload('files', (builder) => {
        builder
          .select('id', 'name', 'libraryId')
          .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      })
      .orderBy('name')
      .paginate(page, search ? 100 : 1)
    return response.ok(library)
  }

  public async show({ response, params }: HttpContextContract) {
    const { id } = params

    const file = await LibraryFile.query().where('id', id).firstOrNotFound()

    return response.ok(file)
  }

  public async update({ request, params, response }: HttpContextContract) {
    const { id } = params

    const pdf = request.file('pdf')
    const libraryFile = await LibraryFile.query().where('id', id).firstOrNotFound()
    const library = await Library.query().where('id', libraryFile.libraryId).firstOrNotFound()

    const librarySlug = slugify(library.name)

    if (await Drive.use('pdf').exists(libraryFile.file)) {
      await Drive.use('pdf').delete(libraryFile.file)
    }
    const name = slugify(pdf!.clientName.replace('.pdf', ''))
    pdf?.moveToDisk(`/${librarySlug}`, { name: `${name}.pdf` }, 'pdf')

    await libraryFile
      .merge({ name: pdf?.clientName.replace('.pdf', ''), file: `${librarySlug}/${name}.pdf` })
      .save()

    return response.ok(libraryFile)
  }
}
