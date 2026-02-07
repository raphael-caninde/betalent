import { proxy } from 'valtio'

const state = proxy({
  email: '',
  password: '',
  passwordConfirm: '',
  code: '',
  sent: false,
})

export const resetPasswordActions = {
  setEmail: email => state.email = email,
  setPassword: password => state.password = password,
  setPasswordConfirm: passwordConfirm => state.passwordConfirm = passwordConfirm,
  setCode: code => state.code = code,
  setSent: sent => state.sent = sent,
}

export { state as resetPasswordStore }
