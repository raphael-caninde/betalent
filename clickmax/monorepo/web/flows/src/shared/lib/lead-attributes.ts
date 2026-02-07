import i18n from '@/shared/lib/i18n'
import { SelectOptionsFromDictionary } from '@/shared/lib/select-helpers'

const tLeadAttributes = i18n.t('shared.leadAttributes')

const UNSUPPORTED_LeadAttributes = {
  language: tLeadAttributes.language,
  profession: tLeadAttributes.profession,
  birthday: tLeadAttributes.birthdate,
}

export const LeadAttributes: Record<string, string> = {
  name: tLeadAttributes.name,
  ...(!import.meta.env.PROD && UNSUPPORTED_LeadAttributes),
}

export function getLeadAttributesOptions() {
  return SelectOptionsFromDictionary(LeadAttributes)
}

// export const LeadAttributes: Record<string, string> = {
//   name: 'Nome',
//   userInfo: 'Informações do Usuário',
//   language: 'Idioma',
//   email: 'E-mail',
//   secondaryEmail: 'E-mail Secundário',
//   telephone: 'Telefone',
//   whatsappNumber: 'Número do WhatsApp',
//   telegramId: 'ID do Telegram',
//   city: 'Cidade',
//   state: 'Estado',
//   address: 'Endereço',
//   genderIdentity: 'Identidade de Gênero',
//   preferences: 'Preferências',
//   profession: 'Profissão',
//   birthday: 'Data de Nascimento',
// }
