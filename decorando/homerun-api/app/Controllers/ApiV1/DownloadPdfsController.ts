import Application from '@ioc:Adonis/Core/Application'
import Drive from '@ioc:Adonis/Core/Drive'
import Env from '@ioc:Adonis/Core/Env'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { PDFDocument } from 'pdf-lib'
import fs from 'fs'
import randomstring from 'randomstring'
import Bull from '@ioc:Rocketseat/Bull'
import PdfExcludePdf from 'App/Jobs/pdf/PdfExcludePdf'
import LibraryFile from 'App/Models/LibraryFile'

export default class DownloadPdfsController {
  public async index({ request, response }: HttpContextContract) {
    const { pdf } = request.all()

    const content = await PDFDocument.load(await Drive.use('pdf').get(pdf))
    const libraryFile = await LibraryFile.query().where('file', pdf).firstOrNotFound()
    const pages = content.getPages()
    for (const [, page] of Object.entries(pages)) {
      page.drawText(`Admin download`, {
        x: 20,
        y: 10,
        size: 12,
      })
    }

    const pdfContent = await content.save()
    const pdfName = `${randomstring.generate(20)}.pdf`
    const path = Application.makePath(
      Env.get('NODE_ENV') === 'production' ? '..' : '',
      'tmp',
      'pdfs',
      pdfName
    )

    fs.writeFileSync(path, pdfContent)

    Bull.schedule(new PdfExcludePdf().key, pdfName, 60 * 2000)
    return response.attachment(path, libraryFile.name)
  }
}
