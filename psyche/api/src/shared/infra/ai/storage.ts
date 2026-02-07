import type {
  Conversation,
  LoaderListEntry,
  Message,
  QueryResponse,
  SourceDetail,
} from '@betalent/embedjs-interfaces'
import type { BaseStore } from '@betalent/embedjs-interfaces'
import type { KyselyDb } from '@shared/database/plugin.js'
import type { MessagesSchema } from '@shared/database/schemas/index.js'
import { formatCurrentDate } from '@shared/lib/date-utils.js'
import type { FastifyBaseLogger } from 'fastify'
import type { ChatCompletionMessageParam } from 'openai/resources/index.mjs'
import type { CustomFieldsType } from './index.js'

export abstract class AiStorage {
  abstract getMessages(): Promise<Array<ChatCompletionMessageParam>>
  abstract insertMessages(): Promise<Array<MessagesSchema>>
}

export class PGStore implements BaseStore<CustomFieldsType> {
  constructor(
    private database: KyselyDb,
    private logger: FastifyBaseLogger,
  ) {}
  async init(): Promise<void> {}

  // loaders
  async addLoaderMetadata(loaderId: string, value: LoaderListEntry): Promise<void> {
    this.logger.debug({ loaderId, value }, 'addLoaderMetadata')

    await this.database.deleteFrom('ai.loaders').where('loaderId', '=', loaderId).execute()

    await this.database
      .insertInto('ai.loaders')
      .values({
        loaderId: loaderId,
        type: value.type,
        chunksProcessed: value.chunksProcessed,
        metadata: JSON.stringify(value.loaderMetadata),
      })
      .execute()
  }

  async getLoaderMetadata(loaderId: string): Promise<LoaderListEntry> {
    this.logger.debug({ loaderId }, 'getLoaderMetadata | input')

    const data = await this.database
      .selectFrom('ai.loaders')
      .select((eb) => [
        'loaderId',
        eb.ref('metadata').$castTo<Record<string, unknown>>().as('metadata'),
        'chunksProcessed',
        'type',
      ])
      .where('loaderId', '=', loaderId)
      .executeTakeFirstOrThrow()

    const response = {
      uniqueId: data.loaderId,
      loaderMetadata: data.metadata,
      chunksProcessed: data.chunksProcessed,
      type: data.type,
    }

    this.logger.debug({ response }, 'getLoaderMetadata | output')

    return response
  }

  async hasLoaderMetadata(loaderId: string): Promise<boolean> {
    this.logger.debug({ loaderId }, 'hasLoaderMetadata | input')

    const data = await this.database
      .selectFrom('ai.loaders')
      .select(['loaderId'])
      .where('loaderId', '=', loaderId)
      .executeTakeFirst()

    this.logger.debug({ has: !!data }, 'hasLoaderMetadata | output')

    return !!data
  }

  async getAllLoaderMetadata(): Promise<Array<LoaderListEntry>> {
    this.logger.debug('getAllLoaderMetadata')

    const data = await this.database
      .selectFrom('ai.loaders')
      .select((eb) => [
        'loaderId',
        eb.ref('metadata').$castTo<Record<string, unknown>>().as('metadata'),
        'chunksProcessed',
        'type',
      ])
      .execute()

    return data.map((loader) => ({
      uniqueId: loader.loaderId,
      loaderMetadata: loader.metadata,
      chunksProcessed: loader.chunksProcessed,
      type: loader.type,
    }))
  }

  // loaderCustomDatas
  async loaderCustomSet<T extends Record<string, unknown>>(
    loaderId: string,
    key: string,
    value: T,
  ): Promise<void> {
    this.logger.debug({ loaderId, key, value }, 'loaderCustomSet')
    throw new Error('Method not implemented.')
  }

  async loaderCustomGet<T extends Record<string, unknown>>(key: string): Promise<T> {
    this.logger.debug({ key }, 'loaderCustomGet')
    throw new Error('Method not implemented.')
  }

  async loaderCustomHas(key: string): Promise<boolean> {
    this.logger.debug({ key }, 'loaderCustomHas')
    throw new Error('Method not implemented.')
  }

  async loaderCustomDelete(key: string): Promise<void> {
    this.logger.debug({ key }, 'loaderCustomDelete')
    throw new Error('Method not implemented.')
  }

  async deleteLoaderMetadataAndCustomValues(loaderId: string): Promise<void> {
    this.logger.debug({ loaderId }, 'deleteLoaderMetadataAndCustomValues')
    throw new Error('Method not implemented.')
  }

  // messages
  async addConversation(
    conversationId: string,
    customFields: CustomFieldsType,
    userEntry: Message,
  ): Promise<void> {
    this.logger.debug({ conversationId, customFields }, 'addConversation')

    await this.database
      .insertInto('ai.chats')
      .values({
        id: conversationId,
        userId: customFields.userId,
        organizationId: customFields.organizationId,
        name: userEntry.content.split('\n')[0] ?? 'Novo chat',
        subtitle: userEntry.content ?? `Conversa iniciada em ${formatCurrentDate()}`,
      })
      .execute()
  }

  async getConversation(
    conversationId: string,
    customFields: CustomFieldsType,
  ): Promise<Conversation> {
    this.logger.debug({ conversationId, customFields }, 'getConversation | input')

    const data = await this.database
      .selectFrom('ai.messages')
      .select(['chatId', 'content', 'role', 'sources', 'createdAt'])
      .where('chatId', '=', conversationId)
      .where('userId', '=', customFields.userId)
      .execute()

    const roles = {
      user: 'HUMAN',
      assistant: 'AI',
      system: 'SYSTEM',
    } as const

    const conversation = {
      conversationId,
      entries: data.map((message) => {
        if (message.role === 'assistant') {
          return {
            id: message.chatId,
            actor: roles[message.role],
            content: message.content,
            sources: message.sources as Array<SourceDetail>,
            timestamp: message.createdAt,
          } satisfies Message
        }

        return {
          id: message.chatId,
          actor: roles[message.role],
          content: message.content,
          sources: undefined,
          timestamp: message.createdAt,
        }
      }),
    }

    this.logger.debug({ conversation }, 'getConversation | output')

    return conversation
  }

  async hasConversation(conversationId: string, customFields: CustomFieldsType): Promise<boolean> {
    this.logger.debug({ conversationId, customFields }, 'hasConversation | input')

    if (conversationId === 'default') {
      return false
    }

    const data = await this.database
      .selectFrom('ai.chats')
      .select(['id'])
      .where('id', '=', conversationId)
      .where('userId', '=', customFields.userId)
      .$if(!!customFields.organizationId, (eb) =>
        eb.where('organizationId', '=', customFields.organizationId!),
      )
      .executeTakeFirst()

    this.logger.debug({ has: !!data }, 'hasConversation | output')

    return !!data
  }

  async deleteConversation(conversationId: string): Promise<void> {
    this.logger.debug({ conversationId }, 'deleteConversation')

    throw new Error('Method not implemented.')
  }

  async addEntryToConversation(
    conversationId: string,
    entry: Message,
    customFields: CustomFieldsType,
    tokenUse?: QueryResponse['tokenUse'],
  ): Promise<void> {
    this.logger.debug({ conversationId, entry, customFields }, 'addEntryToConversation')

    const roles = {
      HUMAN: 'user',
      AI: 'assistant',
      SYSTEM: 'system',
    } as const

    const tokens = tokenUse?.inputTokens
      ? {
          promptTokens: Number(tokenUse?.inputTokens),
          completionTokens: Number(tokenUse?.outputTokens),
          totalTokens: Number(tokenUse?.inputTokens) + Number(tokenUse?.outputTokens),
        }
      : {}

    await this.database
      .insertInto('ai.messages')
      .values({
        id: entry.id,
        chatId: conversationId,
        role: roles[entry.actor],
        content: entry.content,
        userId: customFields.userId,
        sources: entry.actor === 'AI' ? JSON.stringify(entry.sources) : undefined,
        ...tokens,
      })
      .execute()
  }

  async clearConversations(): Promise<void> {
    throw new Error('Method not implemented.')
  }
}
