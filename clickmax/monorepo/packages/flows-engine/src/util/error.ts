import { UnrecoverableError } from 'bullmq'

/**
 * Um erro que não pode ser recuperado
 */
export class JobError extends UnrecoverableError {
  override name = 'JobError'

  constructor(message: string, data?: Record<string, unknown>) {
    super(message)
    Object.assign(this, data)
  }
}
