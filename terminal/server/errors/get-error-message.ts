/**
 * Extracts an error message from any value.
 *
 * @param error - an error or any other type
 * @returns the Error message, or the string representation of the value
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return String(error)
}
