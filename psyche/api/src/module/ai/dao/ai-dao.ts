import type { KyselyDb } from '@shared/database/plugin.js'
import type { ChatsSchema, MessagesSchema } from '@shared/database/schemas/ai.js'
import {
  AgentNotFoundError,
  ChatNotFound,
  DataSourceNotFoundError,
  MissingParameter,
} from '../exceptions.js'
import type { CreateAgentModel } from '../models.js'
import type { ChatCreateInput, MessageCreateInput } from './types.js'

export class AIDao {
  constructor(private readonly db: KyselyDb) {}

  async getChatsByUserId(userId: string, options: { offset: number; limit: number }) {
    if (!userId) {
      throw new MissingParameter('userId')
    }

    const data = await this.db
      .selectFrom('ai.chats')
      .where('ai.chats.userId', '=', userId)
      .where('ai.chats.deletedAt', 'is', null)
      .where('ai.chats.organizationId', 'is not', null)
      .select(['ai.chats.id', 'ai.chats.name', 'ai.chats.createdAt', 'ai.chats.subtitle'])
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'ai.chats.id',
        'ai.chats.name',
        'ai.chats.createdAt',
        'ai.chats.subtitle',
      ])
      .orderBy('ai.chats.createdAt', 'desc')
      .offset(options.offset)
      .limit(options.limit)
      .execute()

    return data
  }

  async getChatById(chatId: string) {
    return await this.db
      .selectFrom('ai.chats')
      .where('ai.chats.id', '=', chatId)
      .where('ai.chats.deletedAt', 'is', null)
      .where('ai.chats.organizationId', 'is not', null)
      .selectAll()
      .executeTakeFirstOrThrow(() => new ChatNotFound())
  }

  async getMessagesByChatId(chatId: string, userId: string) {
    if (!chatId) {
      throw new MissingParameter('chatId')
    }

    const result = await this.db
      .selectFrom('ai.messages')
      .innerJoin('ai.chats', 'ai.chats.id', 'ai.messages.chatId')
      .where('ai.messages.chatId', '=', chatId)
      .where('ai.chats.userId', '=', userId)
      .where('ai.chats.organizationId', 'is not', null)
      .where('ai.messages.deletedAt', 'is', null)
      .select([
        'ai.messages.id',
        'ai.messages.chatId',
        'ai.messages.userId',
        'ai.messages.role',
        'ai.messages.content as message',
        'ai.messages.order',
        'ai.messages.createdAt',
      ])
      .orderBy('ai.messages.order', 'desc')
      .execute()

    return result
  }

  async getMemoryBlocksByLettaId(agentLettaId: string) {
    if (!agentLettaId) {
      throw new MissingParameter('agentLettaId')
    }

    const agent = await this.db
      .selectFrom('ai.agents')
      .where('ai.agents.agentLettaId', '=', agentLettaId)
      .select(['ai.agents.id'])
      .executeTakeFirstOrThrow(() => new AgentNotFoundError())

    const blocks = await this.db
      .selectFrom('ai.memoryBlocks')
      .where('ai.memoryBlocks.agentId', '=', agent.id)
      .selectAll()
      .execute()

    return blocks
  }

  async createAgent(body: CreateAgentModel) {
    if (!body.name) {
      throw new MissingParameter('name')
    }
    if (!body.agentLettaId) {
      throw new MissingParameter('agentLettaId')
    }

    const insertedAgent = await this.db
      .insertInto('ai.agents')
      .values({
        name: body.name,
        agentLettaId: body.agentLettaId,
        description: body.description,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    return { ...insertedAgent }
  }

  async getFirstAgent() {
    return await this.db
      .selectFrom('ai.agents')
      .selectAll()
      .limit(1)
      .executeTakeFirstOrThrow(() => new AgentNotFoundError())
  }

  async getAgentByLettaId(agentLettaId: string) {
    if (!agentLettaId) {
      throw new MissingParameter('agentLettaId')
    }

    const agent = await this.db
      .selectFrom('ai.agents')
      .where('ai.agents.agentLettaId', '=', agentLettaId)
      .selectAll()
      .executeTakeFirstOrThrow(() => new AgentNotFoundError())

    return agent
  }

  async createChat(params: ChatCreateInput, executor: KyselyDb = this.db) {
    const createdChat = await executor
      .insertInto('ai.chats')
      .values(params)
      .returningAll()
      .executeTakeFirstOrThrow()

    return createdChat
  }

  async createMessage(params: MessageCreateInput, executor: KyselyDb = this.db) {
    const createdMessage = await executor
      .insertInto('ai.messages')
      .values(params)
      .returningAll()
      .executeTakeFirstOrThrow()

    return createdMessage
  }

  /**
   * Saves a chat and its associated messages within a database transaction.
   *
   * @param chatData - The data for creating a new chat. If null, no chat will be created.
   * @param messages - An array of message data to be saved.
   * @returns A promise that resolves to an object containing the saved chat (if created)
   * and an array of the saved messages.
   *
   * @throws Will throw an error if the transaction fails or if saving the chat or messages fails.
   */
  async saveChatAndMessages(
    chatData: ChatCreateInput | null,
    messages: MessageCreateInput[],
  ): Promise<{ chat?: ChatsSchema; messages: MessagesSchema[] }> {
    return await this.db.transaction().execute(async (trx) => {
      const exec = trx as unknown as KyselyDb
      let chat: ChatsSchema | undefined

      if (chatData) {
        chat = await this.createChat(chatData, exec)
      }

      const savedMessages: MessagesSchema[] = []
      for (const msg of messages) {
        const message = await this.createMessage(msg, exec)
        savedMessages.push(message as MessagesSchema)
      }

      return { chat, messages: savedMessages }
    })
  }

  async saveMemoryBlock(params: {
    memoryBlockId: string
    label: string
    description: string
    agentId: string
  }) {
    const { memoryBlockId, label, description, agentId } = params

    if (!memoryBlockId) {
      throw new MissingParameter('memoryBlockId')
    }

    if (!agentId) {
      throw new MissingParameter('agentId')
    }

    const createdMemoryBlock = await this.db
      .insertInto('ai.memoryBlocks')
      .values({
        lettaMemoryBlockId: memoryBlockId,
        label,
        description,
        agentId,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    return createdMemoryBlock
  }

  async saveSource(params: {
    sourceId: string
    name: string
    organizationId: string
    visibility: string
    description: string
  }): Promise<void> {
    const { sourceId, organizationId, visibility, description, name } = params

    if (!sourceId) {
      throw new MissingParameter('sourceId')
    }

    if (!organizationId) {
      throw new MissingParameter('organizationId')
    }

    await this.db
      .insertInto('ai.dataSources')
      .values({
        lettaDataSourceId: sourceId,
        organizationId,
        visibility,
        description,
        name,
      })
      .execute()
  }

  async getDataSources({ organizationId, userId }: { organizationId: string; userId: string }) {
    if (!organizationId) {
      throw new MissingParameter('organizationId')
    }

    if (!userId) {
      throw new MissingParameter('userId')
    }

    const dataSources = await this.db
      .selectFrom('ai.dataSources as ds')
      .distinct()
      .leftJoin('ai.dataSourcesPermission as perm', (join) =>
        join.onRef('perm.dataSourcesId', '=', 'ds.id').on('perm.userId', '=', userId),
      )
      .where('ds.organizationId', '=', organizationId)
      .where((qb) => qb.or([qb('ds.visibility', '=', 'public'), qb('perm.userId', 'is not', null)]))
      .selectAll()
      .execute()

    return dataSources
  }

  async saveDataSource(params: {
    dataSourceId: string
    organizationId: string
    visibility: string
    description: string
    name: string
  }) {
    const { dataSourceId, organizationId, visibility, description, name } = params

    if (!dataSourceId) {
      throw new MissingParameter('dataSourceId')
    }

    if (!organizationId) {
      throw new MissingParameter('organizationId')
    }

    const createdDataSource = await this.db
      .insertInto('ai.dataSources')
      .values({
        lettaDataSourceId: dataSourceId,
        organizationId,
        visibility,
        description,
        name,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    return createdDataSource
  }

  async saveDataSourcePermission(params: {
    dataSourcesId: string
    userId: string
  }): Promise<void> {
    const { dataSourcesId, userId } = params

    if (!dataSourcesId) {
      throw new MissingParameter('dataSourceId')
    }

    if (!userId) {
      throw new MissingParameter('userId')
    }

    await this.db
      .insertInto('ai.dataSourcesPermission')
      .values({
        dataSourcesId,
        userId,
      })
      .execute()
  }

  async getDataSourceById(dataSourceId: string) {
    if (!dataSourceId) {
      throw new MissingParameter('dataSourceId')
    }

    const dataSource = await this.db
      .selectFrom('ai.dataSources')
      .where('ai.dataSources.id', '=', dataSourceId)
      .selectAll()
      .executeTakeFirstOrThrow(() => new DataSourceNotFoundError())

    return dataSource
  }
}
