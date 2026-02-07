import { db } from '@shared/database/kysely.js'
import { RagBuilder } from '@shared/infra/ai/index.js'
import { loadAndFormatJsonFile } from '@shared/infra/ai/load-and-format-json-file.js'
import { Env } from '@shared/lib/environment.js'
import type { FastifyBaseLogger } from 'fastify'
import { userContextContent, userContextContentEnterprise } from './constants.js'

const user = await db.selectFrom('identity.users').select(['id']).executeTakeFirstOrThrow()
const organization = await db
  .selectFrom('identity.organizations')
  .select(['id'])
  .executeTakeFirstOrThrow()

{
  const rag = await new RagBuilder(db, { debug: console.log } as FastifyBaseLogger)
    .setModel({ model: 'gpt-4o-mini-2024-07-18', apiKey: Env.OPENAI_API_KEY })
    .setType('enterprise')
    .build()

  await rag.addTextContext({
    text: loadAndFormatJsonFile({
      date: '2025-02-03',
      path: './examples/ai/polygons.geojson.json',
    }),
    splitByLine: true,
    metadata: {
      customOrganizationId: organization.id,
    },
    chunkSize: 1000,
  })

  await rag.addTextContext({
    text: userContextContent,
  })

  await rag.processInput({
    input: 'o q é Harpia P-71?',
    organizationId: organization.id,
    userId: user.id,
  })
}

{
  const rag = await new RagBuilder(db, { debug: console.log } as FastifyBaseLogger)
    .setModel({ model: 'gpt-4o-mini-2024-07-18', apiKey: Env.OPENAI_ENTERPRISE_API_KEY })
    .setType('enterprise')
    .build()

  await rag.addTextContext({
    text: userContextContentEnterprise,
    chunkSize: 1000,
  })

  await rag.processInput({
    input: 'quais as soluções Analíticas Disponíveis?',
    organizationId: organization.id,
    userId: user.id,
  })
}
