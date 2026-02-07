export class ChatNotFound extends Error {
  override message = 'Chat not found'
  override name = 'ChatNotFound'
}

export class MissingParameter extends Error {
  constructor(param: string) {
    super(`Missing parameter: ${param}`)
    this.name = 'MissingParameter'
  }
}
