import { z } from 'zod'

const AddressSchema = z.object({
  city: z.string().min('1', 'city'),
  complement: z.string().optional(),
  country: z.string().min('1', 'country').default('BR'),
  neighborhood: z.string().min('1', 'neighborhood'),
  number: z.number().nonnegative('number'),
  state: z.string().min('1', 'state'),
  street: z.string().min('1', 'street'),
  zipCode: z.string().min('8', 'zipCode'),
})

const TelephoneSchema = z.object({
  areaCode: z.string().min('2', 'areaCode'),
  countryCode: z.string().min('2', 'countryCode'),
  number: z.string().min('8', 'number'),
})

const SellerSchema = {
  updateIndividual: z.object({
    accountType: z.string().default('individual'),
    address: AddressSchema,
    bankAccount: z.object({
      account: z.string().min('1', 'account'),
      accountDigit: z.string().min('1', 'accountDigit'),
      agency: z.string().min('4', 'agency'),
      agencyDigit: z.string().optional(),
      bankCode: z.string().min('1', 'bankCode'),
      type: z.string().min('1', 'type'),
    }),
    birthdate: z.string(),
    document: z.string().min('11', 'document'),
    email: z.string().email(),
    firstName: z.string().min('3', 'firstName'),
    lastName: z.string().min('3', 'lastName'),
    statementDescriptor: z.string()
      .min(5, { message: 'statementDescriptorErrorMin' })
      .max(40, { message: 'statementDescriptorErrorMax' }),
    telephone: TelephoneSchema,
    revenue: z.number().min('1000', 'revenue'),
  }),
  updateCompany: z.object({
    accountType: z.string().default('company'),
    address: AddressSchema,
    bankAccount: z.object({
      account: z.string().min('1', 'account'),
      accountDigit: z.string().min('1', 'accountDigit'),
      agency: z.string().min('4', 'agency'),
      agencyDigit: z.string().optional(),
      bankCode: z.string().min('1', 'bankCode'),
      type: z.string().min('1', 'type'),
    }),
    birthdate: z.string(),
    business: z
      .object({
        address: AddressSchema,
        document: z.string().min('11', 'document'),
        email: z.string().email(),
        name: z.string().min('10', 'name'),
        openingDate: z.string(),
        telephone: TelephoneSchema
      }),
    document: z.string().min('11', 'document'),
    email: z.string().email(),
    firstName: z.string().min('3', 'firstName'),
    lastName: z.string().min('3', 'lastName'),
    statementDescriptor: z.string().min('5', 'statementDescriptor'),
    telephone: TelephoneSchema,
    revenue: z.number().min('1000', 'revenue'),
  }),
}

export default SellerSchema
