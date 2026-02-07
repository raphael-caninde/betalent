import {
  AlreadyExistsError,
  CreateResourceError,
  DeleteResourceError,
  InvalidOrMissingFilesError,
  NoFilesUploadedError,
  NotAuthenticatedError,
  NotFoundError,
  PermissionDeniedError,
  UpdateResourceError,
  InvalidParameterError,
} from '.'
import { getErrorMessage } from './get-error-message'

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
const errorStatusMap = new Map<new (...args: any[]) => Error, number>([
  [AlreadyExistsError, 409],
  [NotFoundError, 404],
  [UpdateResourceError, 409],
  [DeleteResourceError, 409],
  [NotAuthenticatedError, 401],
  [CreateResourceError, 400],
  [PermissionDeniedError, 403],
  [InvalidOrMissingFilesError, 400],
  [NoFilesUploadedError, 400],
  [InvalidParameterError, 400],
])

/**S
 * Handles an unknown error by mapping it to an appropriate HTTP status code and throwing a standardized error.
 * Iterates through a predefined map of error classes to status codes, and if the error matches one of the classes,
 * throws a new error with the corresponding status code and message. If no match is found, throws a generic 500 error.
 *
 * @param err - The unknown error object to handle.
 * @throws Throws a standardized error with an appropriate HTTP status code and message.
 */
export function handleError(err: unknown) {
  for (const [ErrorClass, statusCode] of errorStatusMap) {
    if (typeof err === 'object' && err !== null && err instanceof ErrorClass) {
      throw createError({ statusCode, statusMessage: (err as Error).message })
    }
  }
  const { statusCode } = err as { statusCode?: number }
  if (statusCode === 403) {
    throw createError({
      statusCode: 403,
      message: getErrorMessage(err),
    })
  }
  throw createError({
    statusCode: 500,
    message: getErrorMessage(err),
  })
}
