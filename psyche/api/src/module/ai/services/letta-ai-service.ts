import { randomUUID } from 'node:crypto'
import type { ChatsSchema, MessagesSchema } from '@shared/database/schemas/ai.js'
import type { MessagesRole } from '@shared/database/types.js'
import type { LettaAI } from '@shared/infra/letta/index.js'
import type { ChatParams, MemoryBlock } from '@shared/infra/letta/types.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { formatCurrentDate } from '@shared/lib/date-utils.js'
import type { AIDao } from '../dao/ai-dao.js'
import type { MessageCreateInput } from '../dao/types.js'
import {
  AgentCreationError,
  AgentNotFoundError,
  ChatNotFound,
  DataSourceNotFoundError,
  MemoryBlockCreationError,
  SaveChatError,
  SourceCreationError,
  StartChatError,
  TitleCreateError,
} from '../exceptions.js'

export class LettaAIService {
  constructor(
    private readonly dao: AIDao,
    private readonly letta: LettaAI,
  ) {}

  public async initialize(): Promise<void> {
    const agent = await this.dao.getFirstAgent()
    if (!agent) throw new AgentNotFoundError()
    this.letta.setAgentId(agent.agentLettaId)
  }

  async createAgent(params: {
    name: string
    memoryBlocks?: MemoryBlock[]
    description: string
  }) {
    const { name, memoryBlocks, description } = params

    const [agentError, agent] = await catchError(
      this.letta.createAgent({
        name,
        memoryBlocks,
      }),
      [AgentCreationError],
    )

    if (agentError || !agent) {
      throw new AgentCreationError()
    }

    return this.dao.createAgent({
      agentLettaId: agent.id,
      name: agent.name,
      description,
    })
  }

  async getFirstAgent() {
    const [error, agent] = await catchError(this.dao.getFirstAgent(), [AgentNotFoundError])

    if (error) {
      throw new AgentNotFoundError()
    }

    return agent
  }

  async handleChat(params: ChatParams) {
    const { organizationId, userId, question, chatId, isNewChat } = params

    const memoryBlockIds = await this.getMemoryBlockIds()

    const dataSourcesIds = await this.getDataSourceIds({ organizationId, userId })

    const [chatErr, chatResponse] = await catchError(
      this.letta.sendMessage({ chatId, question, memoryBlockIds, dataSourcesIds }),
      [StartChatError],
    )

    if (chatErr) {
      throw new StartChatError()
    }

    const messages = [
      { chatId, userId, role: 'user' as MessagesRole, content: question },
      {
        id: randomUUID(),
        chatId,
        userId,
        role: 'assistant' as MessagesRole,
        content: chatResponse.message.content.toString(),
        messageLettaId: chatResponse.message.id,
        promptTokens: chatResponse.stats.promptTokens,
        completionTokens: chatResponse.stats.completionTokens,
        totalTokens: chatResponse.stats.totalTokens,
        sources: JSON.stringify([chatResponse.message.source]),
      },
    ] as MessageCreateInput[]

    let saved: { chat?: ChatsSchema; messages: MessagesSchema[] }
    if (isNewChat) {
      const [titleErr, chatTitle] = await catchError(this.letta.generatedTitle(question), [
        TitleCreateError,
      ])
      if (titleErr) throw new TitleCreateError()

      const [saveErr, saveResult] = await catchError(
        this.dao.saveChatAndMessages(
          {
            id: chatId,
            organizationId,
            userId,
            name: chatTitle.message.content.toString(),
            subtitle: `Conversa iniciada em ${formatCurrentDate()}`,
          },
          messages,
        ),
        [SaveChatError],
      )
      if (saveErr || !saveResult) throw new SaveChatError()
      saved = saveResult
    } else {
      const [saveErr, saveResult] = await catchError(this.dao.saveChatAndMessages(null, messages), [
        SaveChatError,
      ])
      if (saveErr || !saveResult) throw new SaveChatError()
      saved = saveResult
    }

    return {
      chat: saved.chat,
      messages: saved.messages,
    }
  }

  async getChatsByUserId(userId: string, options: { offset: number; limit: number }) {
    const chats = this.dao.getChatsByUserId(userId, options)
    return chats
  }

  async getMessagesByChatId(chatId: string, userId: string) {
    const messages = await this.dao.getMessagesByChatId(chatId, userId)
    return messages
  }

  async getChatById(chatId: string) {
    const [error, chatInfo] = await catchError(this.dao.getChatById(chatId), [ChatNotFound])
    if (error) {
      throw new ChatNotFound()
    }
    return chatInfo
  }

  private async getMemoryBlockIds(): Promise<string[]> {
    const [error, blocks] = await catchError(
      this.dao.getMemoryBlocksByLettaId(this.letta.getAgentId()),
      [MemoryBlockCreationError],
    )

    if (error) {
      throw new AgentNotFoundError()
    }

    return blocks.map((b) => b.lettaMemoryBlockId).filter((id): id is string => !!id)
  }

  private async getDataSourceIds(params: {
    organizationId: string
    userId: string
  }): Promise<string[]> {
    const dataSources = await this.dao.getDataSources(params)
    return dataSources.map((ds) => ds.lettaDataSourceId).filter((id): id is string => !!id)
  }

  async createSource(params: {
    name: string
    description: string
    organizationId: string
    visibility: string
    userId: string
  }) {
    const { name, description, organizationId, visibility, userId } = params
    const [sourceError, source] = await catchError(
      this.letta.createSource({
        name,
        description,
      }),
      [SourceCreationError],
    )

    if (sourceError || !source) {
      throw new SourceCreationError()
    }

    const dataSource = await this.dao.saveDataSource({
      dataSourceId: source.id!,
      description,
      name,
      organizationId,
      visibility,
    })

    if (visibility === 'private') {
      await this.dao.saveDataSourcePermission({
        dataSourcesId: dataSource.id,
        userId,
      })
    }
    return dataSource
  }

  async createMemoryBlock({
    label,
    description,
    value,
    agentId,
  }: {
    label: string
    description: string
    value: string
    agentId: string
  }) {
    const [memoryBlockError, memoryBlock] = await catchError(
      this.letta.createMemoryBlock({
        label,
        description,
        value,
      }),
      [MemoryBlockCreationError],
    )

    if (memoryBlockError || !memoryBlock) {
      throw new MemoryBlockCreationError()
    }

    const savedMemoryBlock = await this.dao.saveMemoryBlock({
      memoryBlockId: memoryBlock.id!,
      label,
      description,
      agentId,
    })

    return savedMemoryBlock
  }

  async getDataSourceById(dataSourceId: string) {
    const [error, dataSource] = await catchError(this.dao.getDataSourceById(dataSourceId), [
      SourceCreationError,
    ])

    if (error || !dataSource) {
      throw new DataSourceNotFoundError()
    }

    return dataSource
  }
}
