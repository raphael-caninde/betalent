import type { BaseLogger, Bindings, ChildLoggerOptions } from 'pino'

/**
 * Logger do engine com suporte para child bindings
 */
export interface PaymentsLogger extends BaseLogger {
  child(bindings: Bindings, options?: ChildLoggerOptions): PaymentsLogger
}

/**
 * Only asserts types at compile time.
 */
export function assertType<
  X,
  Y,
  R = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false,
>(_: R extends true ? true : 'Type mismatch') {}
