import { useTranslation } from 'react-i18next'

type useErrorsProps = {
  Codes: { [key: string]: string }
  Fields: { [key: string]: string }
}

export default function useErrors(messages: useErrorsProps) {
  const { t: translations } = useTranslation()
  const t = translations('Error.Codes', { returnObjects: true })

  /**
   * @param {string} code
   * @param {string} field
   */
  function getMessage(code = '', field = '') {
    const _field = messages.Fields[field]
    const _code = messages.Codes[code]

    const hasField = (_field ?? '').length > 0
    const hasCode = (_code ?? '').length > 0

    const codeMessage = hasCode ? _code : t.INTERNAL_ERROR
    const fieldMessage = hasField ? _field : ''

    return `${fieldMessage} ${hasField ? codeMessage : `${(codeMessage ?? '').charAt(0).toUpperCase() + (codeMessage ?? '').slice(1)}`}`
  }

  return { getMessage }
}
