import parsePhoneNumber from 'libphonenumber-js/max'

/**
 * Parses a phone number and returns it in the E.164 format.
 */
export function phoneToE164(phone: string) {
  const parsed = parsePhoneNumber(phone, { defaultCountry: 'BR' })

  // Não pode ser parseado
  if (!parsed) {
    return null
  }

  // Valida se tem o digito 9 sobrando
  if (parsed.country === 'BR') {
    // Sem o Type.MOBILE = não tem o 9
    if (!parsed.getType()) {
      return phoneToE164(`${parsed.number.slice(0, 5)}9${parsed.number.slice(5)}`)
    }
  }

  // Remove o + do início
  return parsed.number.startsWith('+') ? parsed.number.slice(1) : parsed.number
}
