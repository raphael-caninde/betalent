import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'
import Drive from '@ioc:Adonis/Core/Drive'
import { PDFDocument } from 'pdf-lib'
import randomstring from 'randomstring'
import fs from 'fs'
import Bull from '@ioc:Rocketseat/Bull'
import PdfExcludePdf from 'App/Jobs/pdf/PdfExcludePdf'
import Client from 'App/Models/Client'
import { PDFDownloadValidator } from 'App/Validators/pdfDownload/PDFDownloadValidator'
import LibraryFile from 'App/Models/LibraryFile'

export default class PdfDownloadsController {
  public async index({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { pdf, fileId } = await request.validate(PDFDownloadValidator)

    const file = await LibraryFile.query().where('id', fileId).firstOrFail()

    file.related('client').sync([user.id], false)
    file.save()

    const content = await PDFDocument.load(await Drive.use('pdf').get(pdf))

    const pages = content.getPages()
    for (const [, page] of Object.entries(pages)) {
      page.drawText(`${user.name.replace(/\W/g, '')} ${user.email} ${user.cpfCnpj || ''}`, {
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
    return response.download(path)
  }
}
