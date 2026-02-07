import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'

/* eslint-disable camelcase */
export const reimportClientNotebooksData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string
) => {
  try {
    const legacyClientNotebooks = await legacyDatabase
      .from('caderno')
      .select('*')
      .where('id_aluno', String(clientId))
      .exec()

    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    // const notebookIds = (
    //   await legacyDatabase.from('caderno').select('id').where('id_aluno', String(clientId))
    // ).map((row) => row.id)

    const notebookQuestionsArray: Array<{
      question_id: number
      notebook_id: number
    }> = []

    // const notebookResponsesArray: Array<{
    //   question_id: number
    //   notebook_id: number
    //   client_id: string
    //   client_response: number
    //   created_at: Date
    //   updated_at: Date
    // }> = []

    for (const legacyClientNotebook of legacyClientNotebooks) {
      const notebook = await Database.from('notebooks')
        .select('id')
        .where('name', legacyClientNotebook.nome)
        .first()

      let notebookId = notebook.id
      if (!notebook) {
        const notebookResults = await database
          .insertQuery()
          .table('notebooks')
          .returning('id')
          .insert({
            client_id: clientUUID,
            notebook_folder_id: null,
            name: legacyClientNotebook.nome,
          })
        notebookId = notebookResults[0]
      }

      const legacyClientNotebookQuestions = await legacyDatabase
        .from('caderno_questao')
        .select('*')
        .where('id_caderno', String(legacyClientNotebook.id))
        .whereIn('id_questao', questionIds)
        .exec()

      // const legacyClientNotebookResponses = await legacyDatabase
      //   .from('caderno_aluno_resposta')
      //   .select('*')
      //   .where('id_aluno', String(clientId))
      //   .whereIn('id_caderno', notebookIds)
      //   .exec()

      legacyClientNotebookQuestions.forEach(async (legacyClientNotebookQuestion) => {
        const notebookQuestion = await Database.from('notebook_questions')
          .where('question_id', legacyClientNotebookQuestion.id_questao)
          .where('notebook_id', notebookId)
          .first()

        if (!notebookQuestion) {
          notebookQuestionsArray.push({
            question_id: legacyClientNotebookQuestion.id_questao,
            notebook_id: notebookId,
          })
        }
      })

      // legacyClientNotebookResponses.forEach(async (legacyClientNotebookResponse) => {
      //   const notebookResponse = await Database.from('notebook_responses')
      //     .where('question_id', legacyClientNotebookResponse.id_pergunta)
      //     .where('notebook_id', notebookId)
      //     .first()

      //   if (!notebookResponse) {
      //     notebookResponsesArray.push({
      //       question_id: legacyClientNotebookResponse.id_pergunta,
      //       notebook_id: notebookId,
      //       client_id: clientUUID,
      //       client_response: legacyClientNotebookResponse.resposta,
      //       created_at: legacyClientNotebookResponse.data_resposta,
      //       updated_at: legacyClientNotebookResponse.data_resposta,
      //     })
      //   }
      // })
    }

    if (notebookQuestionsArray.length > 0) {
      await database.insertQuery().table('notebook_questions').insert(notebookQuestionsArray)
    }

    // if (notebookResponsesArray.length > 0) {
    //   await database.insertQuery().table('notebook_responses').insert(notebookResponsesArray)
    // }
  } catch (error) {
    const customError = new CustomError('Failed to reimport client notebooks data', error)
    throw customError
  }
}
