import { z } from 'zod'
import { validateCPForCNPJ } from '@/shared/lib/formatter'

export const PersonalDataFormSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Campo obrigatório')
      .regex(
        /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?: [A-Za-zÀ-ÖØ-öø-ÿ]+)+\s*$/,
        'O nome deve conter pelo menos um nome e um sobrenome',
      ),
    email: z.string().email('Campo obrigatório'),
    confirmEmail: z.string().email('Campo obrigatório'),
    phoneNumber: z.string().min(5, 'Campo obrigatório'),
    documentNumber: z.string().refine(validateCPForCNPJ, {
      message: 'Documento inválido',
    }),
  })
  .refine((data) => data.email === data.confirmEmail, {
    message: 'Os e-mails não coincidem',
    path: ['confirmEmail'],
  })

export const AddressFormSchema = z.object({
  cep: z
    .string()
    .regex(/^\d{5}-\d{3}$/, 'Formato de CEP inválido')
    .min(1, 'Campo obrigatório'),
  state: z.string().min(2, 'Campo obrigatório').max(2),
  neighborhood: z.string().min(2, 'Campo obrigatório'),
  city: z.string().min(2, 'Campo obrigatório'),
  street: z.string().min(2, 'Campo obrigatório'),
  number: z.string().min(1, 'Campo obrigatório'),
  complement: z.string().optional(),
})

export const CreditCardFormSchema = z.object({
  paymentType: z.string(),
  cardName: z.string().min(1, 'Campo obrigatório'),
  cardNumber: z.string().min(16, 'Campo obrigatório'),
  validity: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Data inválida')
    .refine((value) => {
      const currentYear = new Date().getFullYear() % 100
      const [_, year] = value.split('/').map(Number)
      return year! >= currentYear
    }, 'Ano inválido (MM/AA)'),
  cvv: z
    .string()
    .transform((value) => value.replace(/_/g, ''))
    .refine((value) => /^\d{3}$/.test(value), {
      message: 'CVV inválido',
    }),
  installment: z.string(),
})

export const CreditCardOneClickBuyFormSchema = z.object({
  installment: z.string(),
  lastNumber: z.string(),
})
