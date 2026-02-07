import { UnrecoverableError } from 'bullmq'

// erro que nao vai ser recuperado
export class JobError extends UnrecoverableError {
  override name = 'JobError'

  constructor(message: string, data?: Record<string, unknown>) {
    super(message)
    Object.assign(this, data)
  }
}
