import Database from '@ioc:Adonis/Lucid/Database'
import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import QuestionError from 'App/Models/QuestionError'

export default class extends BaseSeeder {
  public async run() {
    const legacyDatabase = Database.connection('legacyLocal')

    const questionsErrorBeforeImport = await QuestionError.query().where(
      'created_at',
      '<',
      '2023-04-04 00:00:00'
    )

    for (const questionError of questionsErrorBeforeImport) {
      const legacyQuestionError = await legacyDatabase
        .from('pergunta_erro')
        .where('id_pergunta', questionError.questionId)
        .where('texto', questionError.text)
        .first()

      questionError.appVersion = legacyQuestionError.app_versao
      questionError.osVersion = legacyQuestionError.so_versao
      questionError.save()
    }
  }
}
