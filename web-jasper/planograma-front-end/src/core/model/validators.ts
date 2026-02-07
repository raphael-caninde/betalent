import { email, helpers, minLength, minValue, required } from '@vuelidate/validators'

const isString = (value: any) => typeof value === 'string'

const isValidSelect = (value: number) => value !== 0

const isValidPhone = (value: string) => {
  const phoneRegex = /^(\(?\d{2}\)?\s?)?(\d{4,5}-?\d{4})$/
  return phoneRegex.test(value)
}

const isValidPostalCode = (value: string) => {
  const postalCodeRegex = /^\d{5}-?\d{3}$/
  return postalCodeRegex.test(value)
}

export const Validators = {
  required: (message: string) => helpers.withMessage(() => message, required),
  string: (message: string) =>
    helpers.withMessage(() => message, helpers.withParams({ type: 'string' }, isString)),
  email: (message: string) => helpers.withMessage(() => message, email),
  minLength: (length: number, message: string) =>
    helpers.withMessage(() => message, minLength(length)),
  isValidSelect: (message: string) =>
    helpers.withMessage(
      () => message,
      helpers.withParams({ type: 'isValidSelect' }, isValidSelect)
    ),
  phone: (message: string) =>
    helpers.withMessage(() => message, helpers.withParams({ type: 'phone' }, isValidPhone)),
  postalCode: (message: string) =>
    helpers.withMessage(
      () => message,
      helpers.withParams({ type: 'postalCode' }, isValidPostalCode)
    ),
  minValue: (value: number, message: string) => helpers.withMessage(() => message, minValue(value))
}
