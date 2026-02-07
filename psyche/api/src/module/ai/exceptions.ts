export class ChatNotFound extends Error {
  override message = 'Chat not found'
  override name = 'ChatNotFound'
}

export class SaveChatError extends Error {
  override message = 'Error saving chat'
  override name = 'SaveChatError'
}

export class TitleCreateError extends Error {
  override message = 'Error creating title'
  override name = 'TitleCreateError'
}

export class MissingParameter extends Error {
  constructor(param: string) {
    super(`Missing parameter: ${param}`)
    this.name = 'MissingParameter'
  }
}

export class StartChatError extends Error {
  override message = 'Error starting chat'
  override name = 'StartChatError'
}

export class SourceCreationError extends Error {
  override message = 'Failed to create source'
  override name = 'SourceCreationError'
}

export class MemoryBlockCreationError extends Error {
  override message = 'Error creating memory block'
  override name = 'MemoryBlockCreationError'
}

export class AgentIdNotSetError extends Error {
  override message = 'Agent ID is not set'
  override name = 'AgentIdNotSetError'
}

export class AgentCreationError extends Error {
  override message = 'Error creating agent'
  override name = 'AgentCreationError'
}

export class AgentNotFoundError extends Error {
  override message = 'Agent not found'
  override name = 'AgentNotFoundError'
}

export class NoAssistantMessageFoundError extends Error {
  override message = 'No assistant message found'
  override name = 'NoAssistantMessageFoundError'
}

export class FileUploadError extends Error {
  override message = 'Error during file upload'
  override name = 'FileUploadError'
}

export class DataSourceNotFoundError extends Error {
  override message = 'Data source not found'
  override name = 'DataSourceNotFoundError'
}
