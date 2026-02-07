import { useTranslations } from 'next-intl'

export default function useErrors (messages) {
  const t = useTranslations('Error.Codes')
  /**
   * @param {string} code
   * @param {string} field
  */
  function getMessage (code, field = '') {
    const _field = messages(`Fields.${field}`)
    const _code = messages(`Codes.${code}`)

    const hasField = !_field.includes('Fields.')
    const hasCode = !_code.includes('Codes.')

    const codeMessage = hasCode ? _code : t('INTERNAL_ERROR')
    const fieldMessage = hasField ? _field : ''

    return `${fieldMessage} ${hasField ? codeMessage : `${codeMessage.charAt(0).toUpperCase() + codeMessage.slice(1)}`}`
  }

  return { getMessage }
}
