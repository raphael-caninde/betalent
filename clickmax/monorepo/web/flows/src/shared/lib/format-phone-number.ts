import i18n from '@/shared/lib/i18n'

export function formatPhoneNumber(phoneNumber: string | undefined): string {
  const tFormatPhone = i18n.t('shared.formatPhoneNumber')
  if (phoneNumber) {
    const cleaned = phoneNumber.replace(/\D/g, '')

    if (cleaned.length !== 11) {
      throw new Error(tFormatPhone.invalid)
    }

    const formatted = cleaned.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, '$1 $2 $3-$4')

    return formatted
  }

  return tFormatPhone.notProvided
}
