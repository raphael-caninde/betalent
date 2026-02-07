import type { Page } from '@/entities/page/model/types'

export interface FormRef {
  isDirty: boolean
}

export interface IntegrationProps {
  goBack: () => void
}

export type AllIntegrations = Pick<
  Exclude<Page['configs'], undefined>,
  'whatsapp' | 'meta' | 'googleAnalytics' | 'googleTagManager'
>

export type IntegrationCard = {
  id: keyof AllIntegrations
  label: string
  description: string
  icon: React.JSX.Element
  isMain: boolean
}

export const eventTypes = [
  { label: 'Adicionar informações de pagamento', code: 'AddPaymentInfo' },
  { label: 'Adicionar ao carrinho', code: 'AddToCart' },
  { label: 'Adicionar à lista de desejos', code: 'AddToWishlist' },
  { label: 'Concluir registro', code: 'CompleteRegistration' },
  { label: 'Contato', code: 'Contact' },
  { label: 'Personalizar produto', code: 'CustomizeProduct' },
  { label: 'Doar', code: 'Donate' },
  { label: 'Encontrar localização', code: 'FindLocation' },
  { label: 'Iniciar finalização da compra', code: 'InitiateCheckout' },
  { label: 'Cadastro', code: 'Lead' },
  { label: 'Compra', code: 'Purchase' },
  { label: 'Programar', code: 'Schedule' },
  { label: 'Pesquisa', code: 'Search' },
  { label: 'Iniciar período de avaliação', code: 'StartTrial' },
  { label: 'Enviar solicitação', code: 'SubmitApplication' },
  { label: 'Assinar', code: 'Subscribe' },
  { label: 'Conteúdo visualizado', code: 'ViewContent' },
] as const
