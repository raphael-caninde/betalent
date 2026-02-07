import Database from '@ioc:Adonis/Lucid/Database'
import Client from 'App/Models/Client'

type ResponseCount = {
  total: number
}

export const countTodayQuestionsResponses = async (clientId: string): Promise<ResponseCount> => {
  const today = new Date().toISOString().split('T')[0]

  const totalResponses = Client.query()
    .select(Database.raw('count(question_responses.id) as total'))
    .where('clients.id', clientId)
    .innerJoin('question_responses', 'question_responses.client_id', 'clients.id')
    .where('question_responses.created_at', 'like', `${today}%`)
    .first()

  return (await totalResponses)?.$extras as unknown as ResponseCount
}
