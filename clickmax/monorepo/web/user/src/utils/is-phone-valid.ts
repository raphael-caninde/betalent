import { PhoneNumberUtil } from 'google-libphonenumber'

const phoneUtil = PhoneNumberUtil.getInstance()

export function isPhoneValid(phone: string): boolean {
  try {
    const parsedNumber = phoneUtil.parseAndKeepRawInput(phone)
    return phoneUtil.isValidNumber(parsedNumber) === true
  } catch (_error) {
    return false
  }
}
