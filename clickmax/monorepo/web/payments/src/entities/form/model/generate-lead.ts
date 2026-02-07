import { parsePhoneNumber } from 'libphonenumber-js'
import type { SetStateAction } from 'react'
import { z } from 'zod'
import { paymentsRepository } from '@/shared/api/payments-repository'

type GenerateLeadProps = {
  hash?: string
  email: string
  fullName?: string
  telephone?: string
  utmCampaign?: string
  utmContent?: string
  utmMedium?: string
  utmSource?: string
  utmTerm?: string
  pageId?: string
  createdLead: boolean
  setCreated: (value: SetStateAction<boolean>) => void
}

const GenerateLeadSchema = z.object({
  hash: z.string().nonempty('Hash é obrigatório'),
  email: z.string().email('Email inválido'),
  fullName: z.string().optional(),
  telephone: z.string().optional(),
})

const checkedPhone = (phone: string | undefined) => {
  const phoneParse = phone && phone.length >= 8 && parsePhoneNumber(phone)
  if (typeof phoneParse === 'object' && phoneParse.isValid()) {
    return phone
  }
  return ''
}

export const GenerateLead = ({
  hash,
  email,
  fullName,
  telephone,
  utmCampaign,
  utmContent,
  utmMedium,
  utmSource,
  utmTerm,
  createdLead,
  pageId,
  setCreated,
}: GenerateLeadProps) => {
  try {
    if (!hash || !email) return
    GenerateLeadSchema.parse({ hash, email, fullName, telephone })

    paymentsRepository
      .trackCheckoutLeads({
        hash,
        email,
        fullName: fullName || '',
        telephone: checkedPhone(telephone),
        utmCampaign,
        utmContent,
        utmMedium,
        utmSource,
        utmTerm,
        funnelCreatedLead: createdLead,
        pageId,
      })
      .then(() => {
        setCreated(true)
      })
      .catch(() => {})
  } catch (_error) {
    return
  }
}
