export const PaymentErrors = {
  paymentExists:
    'Detectamos que você já possui uma compra. Em caso de dúvidas, entre em contato com o suporte.',
  invalidEmail: 'Algo deu errado! Confira seu e-mail e tente novamente.',
  invalidCard: 'Cartão inválido! Confira os dados do cartão e tente novamente.',
  trialSubscription: 'Você já utilizou uma assinatura de avaliação gratuita anteriormente.',
  limitExceeded: 'Valor excedido! Contate a central do seu cartão.',
  defaultCreditCard: 'Algo deu errado! Confira os dados do cartão e tente novamente.',
  default: 'Algo deu errado! Confira os dados e tente novamente.',
}

interface PaymentErrorsInfoProps {
  error: string
  creditCard?: boolean
}

export const PaymentErrorsInfo = ({ error, creditCard }: PaymentErrorsInfoProps) => {
  switch (error) {
    case 'Payment already exists':
      return PaymentErrors.paymentExists
    case 'Invalid email':
      return PaymentErrors.invalidEmail
    case 'User already had a free trial subscription':
      return PaymentErrors.trialSubscription
    case 'Invalid card':
      return PaymentErrors.invalidCard
    case 'Limit exceeded':
      return PaymentErrors.limitExceeded
    default:
      return creditCard ? PaymentErrors.defaultCreditCard : PaymentErrors.default
  }
}
