export const separatePhoneNumber = (phoneNumber: string) => {
  const phoneRemoveCharacter = phoneNumber?.replace(/[+\-\s]/g, '')
  const regex = /(\d{2})(\d{2})(\d{8,9})/
  const result = regex.exec(phoneRemoveCharacter)

  if (!result) {
    return null
  }

  return {
    countryCode: result[1],
    areaCode: result[2],
    number: result[3],
  }
}
