import { AIDao } from '@module/ai/dao/ai-dao.js'
import { LettaAIService } from '@module/ai/services/letta-ai-service.js'
import { db } from '@shared/database/kysely.js'
import { AGENT_DESCRIPTION, AGENT_NAME } from '@shared/infra/ai/constants.js'
import { LettaAI } from '@shared/infra/letta/index.js'
import { Env } from '@shared/lib/environment.js'

import fp from 'fastify-plugin'

export const AgentPlugin = fp(async (fastify) => {
  const agentRecord = await db
    .selectFrom('ai.agents')
    .select('id')
    .where('name', '=', AGENT_NAME)
    .executeTakeFirst()

  const dao = new AIDao(db)
  const lettaClient = new LettaAI(Env.LETTA_BASE_URL)
  const lettaService = new LettaAIService(dao, lettaClient)

  fastify.decorate('lettaService', lettaService)

  if (!agentRecord) {
    await lettaService.createAgent({
      name: AGENT_NAME,
      description: AGENT_DESCRIPTION,
    })
    fastify.log.info('Default Agent criado')
  }
})
