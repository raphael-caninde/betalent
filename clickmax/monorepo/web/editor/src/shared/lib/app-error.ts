/* eslint-disable no-console */

interface AppErrorConstructor {
  id: string
  message?: string
  original?: unknown
}

export class AppError extends Error {
  public id: string
  public override message: string
  public original?: unknown

  constructor({ id, message, original }: AppErrorConstructor) {
    const _message = message || 'Ocorreu um erro inesperado'

    super(_message)

    this.id = id
    this.message = _message
    this.original = original
  }

  static parse(id: string, error: unknown) {
    if (error instanceof AppError) {
      return error
    }

    return new AppError({ id, original: error })
  }
}
