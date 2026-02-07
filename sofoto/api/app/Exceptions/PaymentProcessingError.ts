export class PaymentProcessingError extends Error {
  constructor(
    message: string,
    public readonly originalError?: Error,
    public readonly context?: unknown
  ) {
    super(message)
    this.name = 'PaymentProcessingError'
  }
}
