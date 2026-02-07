import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import GenerateQuestion from 'App/Jobs/AI/GenerateQuestion'
import { StoreValidator } from 'App/Validators/ApiV1/AI/GenerateQuestions/Validator'
import Admin from 'App/Models/Admin'
import { ImportFile } from 'App/utils/OpenAi'

export default class GenerateQuestionsController {
  public async store({ request, response, auth }: HttpContextContract) {
    const data = await request.validate(StoreValidator)
    const user = auth.user as Admin
    const archive = request.file('archive')!

    await archive.moveToDisk('', { name: archive.filePath }, 'temp')

    const filePath = archive.filePath!

    const fileId = await ImportFile(filePath)
    await Bull.add(new GenerateQuestion().key, {
      ...data,
      fileId: fileId,
      userId: user.id,
    })

    return response.ok({ message: 'Generating questions!' })
  }
}
