import fs from 'node:fs'
import { LettaClient } from '@letta-ai/letta-client'
import type {
  CreateAgentRequest,
  CreateBlock,
  LettaResponse,
} from '@letta-ai/letta-client/api/index.js'
import {
  AgentIdNotSetError,
  FileUploadError,
  MemoryBlockCreationError,
  NoAssistantMessageFoundError,
  SourceCreationError,
  StartChatError,
} from '@module/ai/exceptions.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { pino } from 'pino'
import { chatAgentConfig } from './config.js'
import { TURING_MEMORY_BLOCKS } from './constants.js'
import type { ExtractedMessage, MemoryBlock, startChat } from './types.js'

const logger = pino()

export class LettaAI {
  private client: LettaClient
  private agentId!: string

  constructor(baseUrl: string, token?: string) {
    this.client = new LettaClient({
      baseUrl,
      token,
    })
  }

  public setAgentId(agentId: string) {
    this.agentId = agentId
  }

  public getAgentId(): string {
    if (!this.agentId) {
      throw new AgentIdNotSetError()
    }
    return this.agentId
  }

  async createAgent({
    name,
    memoryBlocks = TURING_MEMORY_BLOCKS,
  }: {
    name: string
    memoryBlocks?: MemoryBlock[]
  }) {
    const agentRequest: CreateAgentRequest = {
      name,
      memoryBlocks,
      ...chatAgentConfig,
      tools: ['archival_memory_search'],
      toolRules: [{ toolName: 'archival_memory_search', type: 'run_first' }],
      messageBufferAutoclear: true,
    }

    return await this.client.agents.create(agentRequest)
  }

  async sendMessage({ question, memoryBlockIds, chatId, dataSourcesIds }: startChat) {
    try {
      await this.attachMemoryBlocks({ memoryBlockIds })
      await this.attachDataSources({ dataSourcesIds })

      const response = await this.client.agents.messages.create(this.agentId, {
        messages: [
          {
            role: 'user',
            content: [{ type: 'text', text: question }],
            otid: chatId,
          },
        ],
      })

      await this.detachMemoryBlock({ memoryBlockIds })
      await this.detachDataSources({ dataSourcesIds })

      return await this.formattedMessage(response)
    } catch (error) {
      logger.error(
        { error, question, memoryBlockIds, chatId, dataSourcesIds },
        'Error in sendMessage',
      )
      throw new StartChatError('An error occurred while sending the message', { cause: error })
    }
  }

  async listSources() {
    return await this.client.sources.list()
  }

  async createMemoryBlock({ label, description, value }: MemoryBlock) {
    const block: CreateBlock = {
      label,
      description,
      value,
      limit: 10000,
    }

    const [error, result] = await catchError(this.client.blocks.create(block), [
      MemoryBlockCreationError,
    ])

    if (error) {
      throw new MemoryBlockCreationError()
    }

    return result
  }

  async attachDataSources({ dataSourcesIds }: { dataSourcesIds: string[] }) {
    const attachedSources = await this.client.agents.sources.list(this.agentId)

    for (const id of dataSourcesIds) {
      if (attachedSources.some((s) => s.id === id)) continue
      await this.client.agents.sources.attach(this.agentId, id)
    }
  }

  async detachDataSources({ dataSourcesIds }: { dataSourcesIds: string[] }) {
    const attachedSources = await this.client.agents.sources.list(this.agentId)

    for (const id of dataSourcesIds) {
      if (!attachedSources.some((s) => s.id === id)) continue
      await this.client.agents.sources.detach(this.agentId, id)
    }
  }

  async attachMemoryBlocks({ memoryBlockIds }: { memoryBlockIds: string[] }) {
    const attachedBlocks = await this.client.agents.blocks.list(this.agentId)

    for (const id of memoryBlockIds) {
      if (attachedBlocks.some((b) => b.id === id)) continue
      await this.client.agents.blocks.attach(this.agentId, id)
    }
  }

  async detachMemoryBlock({ memoryBlockIds }: { memoryBlockIds: string[] }) {
    const attachedBlocks = await this.client.agents.blocks.list(this.agentId)

    for (const id of memoryBlockIds) {
      if (!attachedBlocks.some((b) => b.id === id)) continue
      await this.client.agents.blocks.detach(this.agentId, id)
    }
  }

  async generatedTitle(question: string) {
    const prompt = `
          Por favor, gere apenas um título bem conciso (máx. 5 palavras) para esta pergunta:
          "${question}"
          **Retorne somente o título**, sem aspas, sem a palavra “Título:” e sem qualquer outro texto.
          `.trim()

    const response = await this.client.agents.messages.create(this.agentId, {
      messages: [
        {
          role: 'system',
          content: prompt,
        },
      ],
    })

    return await this.formattedMessage(response)
  }

  async formattedMessage(response: LettaResponse): Promise<ExtractedMessage> {
    const stats = response.usage

    const assistantMsg = response.messages.find((m) => m.messageType === 'assistant_message')
    const assistantReasoning = response.messages.find((m) => m.messageType === 'reasoning_message')
    if (!assistantMsg || !assistantReasoning) {
      throw new NoAssistantMessageFoundError()
    }

    const { id, date, messageType, content } = assistantMsg
    const { source, reasoning } = assistantReasoning

    return {
      stats,
      message: { id, date, messageType, source, reasoning, content },
    }
  }

  async createSource(params: { name: string; description?: string }) {
    const { name, description } = params

    const [error, source] = await catchError(
      this.client.sources.create({
        name,
        description,
        embedding: chatAgentConfig.embedding,
      }),
      [SourceCreationError],
    )

    if (error || !source) {
      throw new SourceCreationError()
    }

    return source
  }

  async addFileToSource(params: { sourceId: string; file: string }) {
    const { sourceId, file } = params

    try {
      await fs.promises.access(file, fs.constants.F_OK)
    } catch (error) {
      throw new FileUploadError(`Arquivo não encontrado: ${file}`)
    }

    const [uploadError, job] = await catchError(
      this.client.sources.files.upload(fs.createReadStream(file), sourceId),
      [SourceCreationError],
    )

    if (uploadError || !job) {
      throw new FileUploadError()
    }

    while (true) {
      const [statusError, status] = await catchError(this.client.jobs.retrieve(job.id!), [
        SourceCreationError,
      ])

      if (statusError) {
        throw new FileUploadError()
      }
      if (status.status === 'completed') break
      if (status.status === 'failed') {
        throw new FileUploadError(`Ingestion failed - job ${job.id} failed`)
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }

  async deleteSource(sourceId: string) {
    return await this.client.sources.delete(sourceId)
  }

  async listSourceFiles(sourceId: string) {
    return await this.client.sources.files.list(sourceId)
  }
}
