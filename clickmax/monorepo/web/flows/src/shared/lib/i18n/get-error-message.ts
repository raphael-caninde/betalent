import type { ParseKeys } from 'i18next'
import i18n from '.'

type ToastNotificationError = { title: string; description: string }
export function getErrorMessage(code?: string): ToastNotificationError {
  const _code = (
    code?.includes('common.errors') ? code : `common.errors.${code}`
  ) as `common.errors.${ParseKeys<'translation', Record<string, unknown>, 'common.errors'>}`

  const codeMessage = i18n.t(_code)

  if (typeof codeMessage !== 'string') return codeMessage

  const hasField = _code !== codeMessage
  const description = hasField ? codeMessage : i18n.t('common.errors.INTERNAL_ERROR')

  return { title: i18n.t('common.errors.OOPS'), description }
}
