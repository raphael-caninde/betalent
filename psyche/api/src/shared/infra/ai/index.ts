import { randomUUID } from 'node:crypto'
import { type RAGApplication, RAGApplicationBuilder, TextLoader } from '@betalent/embedjs'
import type { QueryResponse } from '@betalent/embedjs-interfaces'
import { OpenAi, OpenAiEmbeddings } from '@betalent/embedjs-openai'
import { QdrantDb } from '@betalent/embedjs-qdrant'
import type { ChatOpenAI } from '@langchain/openai'
import type { KyselyDb } from '@shared/database/plugin.js'
import { Env } from '@shared/lib/environment.js'
import type { FastifyBaseLogger } from 'fastify'
import { systemContent, systemContentEnterprise } from './constants.js'
import { PGStore } from './storage.js'

export abstract class AiClientBase {
  abstract processInput(args: {
    input: string
    userId: string
    organizationId?: string
    chatId?: string
  }): Promise<QueryResponse>
}

export type CustomFieldsType = { userId: string; organizationId?: string }

type RagBuilderType = 'enterprise'

export class RagBuilder {
  private type!: RagBuilderType
  private modelConfig: ConstructorParameters<typeof ChatOpenAI>[0]

  constructor(
    private kyselyDb: KyselyDb,
    private logger: FastifyBaseLogger,
  ) {}

  setType(type: RagBuilderType) {
    this.type = type

    return this
  }

  getType() {
    return this.type
  }

  setModel(config: ConstructorParameters<typeof ChatOpenAI>[0]) {
    this.modelConfig = config
    return this
  }

  getModel() {
    return this.modelConfig
  }

  async build() {
    const entity = new RagClient(this)
    await entity.init()

    return entity
  }

  getLogger() {
    return this.logger
  }

  getKyselyDb() {
    return this.kyselyDb
  }
}

class RagClient implements AiClientBase {
  ragApplication!: RAGApplication<CustomFieldsType>
  type: RagBuilderType
  logger: FastifyBaseLogger
  kyselyDb: KyselyDb

  constructor(private ragBuilder: RagBuilder) {
    this.logger = ragBuilder.getLogger()
    this.kyselyDb = ragBuilder.getKyselyDb()
    this.type = this.ragBuilder.getType()
  }

  async init() {
    if (!this.ragBuilder.getModel()) {
      throw new Error('Model not set')
    }

    const ragApplication = await new RAGApplicationBuilder()
      .setModel(new OpenAi(this.ragBuilder.getModel()))
      .setEmbeddingModel(new OpenAiEmbeddings({ model: 'text-embedding-3-large' }))
      .setVectorDatabase(
        new QdrantDb({
          url: Env.QDRANT_URL,
          apiKey: Env.QDRANT_API_KEY,
          clusterName: 'enterprise',
        }),
      )
      .setStore<CustomFieldsType>(new PGStore(this.kyselyDb, this.logger))
      .setSystemMessage(this.type === 'enterprise' ? systemContentEnterprise : systemContent)
      .setEmbeddingRelevanceCutOff(0.3)
      .setSearchResultCount(10)
      .build()

    this.ragApplication = ragApplication

    return ragApplication
  }

  async addTextContext(params: {
    text: string
    chunkSize?: number
    chunkOverlap?: number
    /** Metadata associated with the text. The metadata should start with `custom`. */
    metadata?: Record<`custom${string}`, string>
    splitByLine?: boolean
  }) {
    const loaderResponse = await this.ragApplication.addLoader(
      new TextLoader({ ...params, metadata: { ...params.metadata, customType: this.type } }),
    )

    this.logger.debug(loaderResponse, 'RAG | Loader response')
  }

  async processInput({
    input,
    userId,
    organizationId,
    chatId = randomUUID(),
  }: { input: string; userId: string; organizationId?: string; chatId?: string }) {
    const response = await this.ragApplication.query(
      input,
      {
        conversationId: chatId,
        filterMatch: organizationId
          ? {
              customType: this.type,
              customOrganizationId: organizationId,
            }
          : {
              customType: this.type,
            },
      },
      {
        userId,
        organizationId,
      },
    )

    this.logger.debug(response, 'RAG | Response')

    return response
  }
}
