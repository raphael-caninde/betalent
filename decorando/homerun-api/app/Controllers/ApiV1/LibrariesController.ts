import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Drive from '@ioc:Adonis/Core/Drive'
import Library from 'App/Models/Library'
import {
  LibraryPaginateValidator,
  LibraryStoreValidator,
} from 'App/Validators/libraries/LibraryValidator'
import LibraryFile from 'App/Models/LibraryFile'
import { slugify } from 'App/utils/Slugify'

export default class LibrariesController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(LibraryPaginateValidator)

    const libraries = await Library.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page, limit)

    response.ok(libraries)
  }

  public async store({ request, response }: HttpContextContract) {
    const { name, pdfFiles } = await request.validate(LibraryStoreValidator)

    const library = await Library.create({ name })

    pdfFiles.forEach(async (file) => {
      if (file.deleted) {
        if (await Drive.use('temp').exists(file.file)) {
          await Drive.use('temp').delete(file.file)
        }
        return
      }
      if (!file.deleted) {
        const pdfName = slugify(file.name.replace('.pdf', ''))
        const contents = await Drive.use('temp').getStream(file.file)
        const pdfPath = `${slugify(library.name)}/${pdfName}.pdf`
        await Drive.use('pdf')
          .putStream(pdfPath, contents)
          .then(async () => {
            await LibraryFile.create({
              name: file.name.replace('.pdf', ''),
              file: pdfPath,
              libraryId: library.id,
            })
          })
        await Drive.use('temp').delete(file.file)
        return
      }
    })

    response.created(library)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const library = await Library.query().preload('files').where('id', id).firstOrNotFound()

    response.ok(library)
  }

  public async update({ request, response }: HttpContextContract) {
    const { name, pdfFiles } = await request.validate(LibraryStoreValidator)
    const { id } = request.params()

    const library = await Library.query().preload('files').where('id', id).firstOrNotFound()

    pdfFiles.forEach(async (file) => {
      if (file.deleted) {
        if (await Drive.use('pdf').exists(file.file)) {
          await Drive.use('pdf').delete(file.file)
          await LibraryFile.query().where('file', file.file).delete()
        } else {
          await Drive.use('temp').delete(file.file)
        }
        return
      }

      if (library.files.filter((filter) => filter.file === file.file).length) {
        const libraryFile = await LibraryFile.query().where('file', file.file).firstOrNotFound()

        await libraryFile.merge({ name: file.name }).save()
        return
      }

      if (!library.files.filter((filter) => filter.file === file.file).length) {
        const pdfName = slugify(file.name.replace('.pdf', ''))
        const contents = await Drive.use('temp').getStream(file.file)
        const pdfPath = `${slugify(library.name)}/${pdfName}.pdf`

        await Drive.use('pdf')
          .putStream(pdfPath, contents)
          .then(async () => {
            await LibraryFile.create({
              name: file.name.replace('.pdf', ''),
              file: pdfPath,
              libraryId: library.id,
            })
          })
        await Drive.use('temp').delete(file.file)
        return
      }
    })

    await library.merge({ name }).save()

    response.ok(library)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const library = await Library.query().preload('files').where('id', id).firstOrNotFound()

    library.files.forEach(async (file) => {
      await Drive.use('pdf').delete(file.file)
    })

    await library.delete()

    return response.noContent()
  }
}
