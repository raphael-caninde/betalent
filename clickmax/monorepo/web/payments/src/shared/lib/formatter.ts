import { validCNPJ } from './cnpj'

export const validateCPF = (cpf: string): boolean => {
  const cpfReplaced = cpf.replace(/\D/g, '')
  if (cpfReplaced.length !== 11 || /^(\d)\1{10}$/.test(cpfReplaced)) return false

  let sum = 0
  let remainder: number
  for (let i = 1; i <= 9; i++) sum += Number.parseInt(cpfReplaced.charAt(i - 1), 10) * (11 - i)
  remainder = (sum * 10) % 11

  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== Number.parseInt(cpfReplaced.charAt(9), 10)) return false

  sum = 0
  for (let i = 1; i <= 10; i++) sum += Number.parseInt(cpfReplaced.charAt(i - 1), 10) * (12 - i)
  remainder = (sum * 10) % 11

  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== Number.parseInt(cpfReplaced.charAt(10), 10)) return false

  return true
}

export const validateCPForCNPJ = (number: string): boolean => {
  const numberReplaced = number.replace(/\D/g, '')
  if (numberReplaced.length === 11) {
    return validateCPF(number)
  }
  if (numberReplaced.length === 14) {
    return validCNPJ(number)
  }
  return false
}
