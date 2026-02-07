import { z } from 'zod/v4'

function isValidCNPJ(cnpj: string): boolean {
  cnpj = cnpj.replace(/[^\d]+/g, '')
  if (cnpj == '' || cnpj.length != 14 || /^(\d)\1{13}$/.test(cnpj)) return false

  let size = cnpj.length - 2
  let numbers = cnpj.substring(0, size)
  const digits = cnpj.substring(size)
  let sum = 0
  let position = size - 7
  for (let i = size; i >= 1; i--) {
    sum += parseInt(numbers.charAt(size - i)) * position--
    if (position < 2) position = 9
  }
  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11)
  if (result != parseInt(digits.charAt(0))) return false

  size = size + 1
  numbers = cnpj.substring(0, size)
  sum = 0
  position = size - 7
  for (let i = size; i >= 1; i--) {
    sum += parseInt(numbers.charAt(size - i)) * position--
    if (position < 2) position = 9
  }
  result = sum % 11 < 2 ? 0 : 11 - (sum % 11)
  if (result != parseInt(digits.charAt(1))) return false
  return true
}

export const companyFormSchema = z.object({
  name: z.string({ error: 'Nome é obrigatório' }),
  CNPJ: z.string({ error: 'CNPJ é obrigatório' }).refine(isValidCNPJ, { message: 'CNPJ inválido' }).optional(),
  phone: z.string().optional(),
  email: z.email({ error: 'Email inválido' }),
  description: z.string().optional(),
})
