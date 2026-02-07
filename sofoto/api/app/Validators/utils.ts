export const passwordRegex =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[ !"#$%&'()*+,\-.\/:;<=>?@[\\\]^_`{|}~]).*/

export const passwordRegexMessage =
  'the {{ field }} must contain at least one character lowercase, one uppercase, one number, and one special character'
