import { email as $email, helpers, minLength, sameAs } from '@vuelidate/validators'

export const IdentityValidators = {
  passwordMinLength: helpers.withMessage(
    () => 'A senha deve conter no mínimo 8 caracteres.',
    minLength(8)
  ),
  email: (message: string) => helpers.withMessage(() => message, $email),
  sameAs: (passwordConfirmation: string) =>
    helpers.withMessage(() => 'As duas senhas devem ser iguais', sameAs(passwordConfirmation))
}
