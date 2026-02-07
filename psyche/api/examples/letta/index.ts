import { randomUUID } from 'node:crypto'
import { AIDao } from '@module/ai/dao/ai-dao.js'
import { LettaAIService } from '@module/ai/services/letta-ai-service.js'
import { db } from '@shared/database/kysely.js'
import { LettaAI } from '@shared/infra/letta/index.js'
import { Env } from '@shared/lib/environment.js'
import { pino } from 'pino'

const logger = pino()

const user = await db
  .selectFrom('identity.users')
  .select(['id'])
  .where('email', '=', 'user@psyche.localhost')
  .executeTakeFirstOrThrow()

const organization = await db
  .selectFrom('identity.organizations')
  .select(['id'])
  .executeTakeFirstOrThrow()

const dao = new AIDao(db)
const lettaClient = new LettaAI(Env.LETTA_BASE_URL)
const serviceLetta = new LettaAIService(dao, lettaClient)

await serviceLetta.initialize()

function logAssistantMessages(chatResponse: { messages: { role: string; content: string }[] }) {
  const assistantMessages = chatResponse.messages.filter((msg) => msg.role === 'assistant')
  const firstAssistantMessage = assistantMessages[0]

  logger.info(firstAssistantMessage)
}

{
  const file = 'examples/letta/ranking-agricultura.md'

  const question = 'Qual o ranking da agricultura?'
  const chatId = randomUUID()

  const chatResponse = await serviceLetta.handleChat({
    organizationId: organization.id,
    userId: user.id,
    question,
    chatId,
    isNewChat: true,
  })

  logAssistantMessages(chatResponse)

  const source = await serviceLetta.createSource({
    name: 'Ranking Agricultura',
    description: 'Dados do Ranking Agricultura',
    organizationId: organization.id,
    visibility: 'public',
    userId: user.id,
  })

  logger.info(`Source created:\n${JSON.stringify(source, null, 2)}`)

  const sourceId = source.lettaDataSourceId

  try {
    await lettaClient.addFileToSource({ sourceId, file })
    const fileResponse = await lettaClient.listSourceFiles(sourceId)
    logger.info(`\nArquivos adicionados à fonte:\n${JSON.stringify(fileResponse, null, 2)}`)
  } catch (error) {
    logger.error(
      `Erro ao adicionar arquivo à fonte: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  const fileResponse = await lettaClient.listSourceFiles(sourceId)

  logger.info(`\nArquivos adicionados à fonte:\n${JSON.stringify(fileResponse, null, 2)}`)

  const chatLetta2 = await serviceLetta.handleChat({
    organizationId: organization.id,
    userId: user.id,
    question,
    chatId,
    isNewChat: false,
  })

  logAssistantMessages(chatLetta2)

  await db.deleteFrom('ai.dataSources').where('id', '=', source.id).execute()
  await lettaClient.deleteSource(source.lettaDataSourceId)
}
