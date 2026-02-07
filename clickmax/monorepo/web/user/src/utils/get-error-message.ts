export function getErrorMessage(
  errorCode: string | undefined,
  errorMessages: { Codes: { [key: string]: string } },
): string {
  if (!errorCode) return 'Unknown error'
  return errorMessages.Codes[errorCode as keyof (typeof errorMessages)['Codes']] || 'Unknown error'
}
