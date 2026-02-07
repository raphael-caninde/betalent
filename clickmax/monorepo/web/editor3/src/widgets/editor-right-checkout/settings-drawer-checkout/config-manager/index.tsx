import { cn } from '@/shared/lib/classnames'
import {
  ArrowRight,
  CartOutlined,
  EditPencil,
  Finance,
  FinanceHand,
  Hourglass,
  MapArrow,
  Money,
  Pin,
  StepList,
} from '@/shared/ui/icons'
import type { ConfigCheckoutModeTypes } from '..'
import { CheckoutAddress } from './address'
import { CheckoutButton } from './button'
import { GeneralStylesCheckout } from './general'
import { CheckoutLoader } from './loader'
import { CheckoutOrderBump } from './order-bump'
import { CheckoutPayments } from './payments'
import { CheckoutProduct } from './product'
import { CheckoutSteps } from './steps'
import { CheckoutSummary } from './summary'

type ConfigCheckoutManagerProps = {
  handleConfigMode: (mode: ConfigCheckoutModeTypes) => void
  hasProduct: boolean
}

type CheckoutElementsConfigsType = {
  icon: JSX.Element
  label: string
  value: ConfigCheckoutModeTypes
}

const elementsConfigs: Array<CheckoutElementsConfigsType> = [
  { icon: <StepList />, label: 'Etapas do checkouts', value: 'steps' },
  {
    icon: <CartOutlined className="text-[#323232]" />,
    label: 'Produto',
    value: 'product',
  },
  { icon: <Pin />, label: 'Opções de endereço', value: 'address' },
  { icon: <Money />, label: 'Métodos de pagamento', value: 'payment-methods' },
  { icon: <Finance />, label: 'Resumo da compra', value: 'history' },
  { icon: <FinanceHand />, label: 'Order bumps', value: 'order-bumps' },
  { icon: <MapArrow />, label: 'Botões', value: 'buttons' },
  { icon: <Hourglass />, label: 'Carregamento', value: 'loading' },
]

export const ConfigCheckoutManager = ({
  handleConfigMode,
  hasProduct,
}: ConfigCheckoutManagerProps) => {
  return (
    <div className="p-4">
      <h4 className="mb-6 font-extrabold font-manrope text-[12px] text-black-base uppercase leading-4">
        GERAL
      </h4>

      <button
        className={cn(
          'flex h-[56px] w-full items-center gap-4 rounded-2xl bg-white px-4 disabled:cursor-not-allowed disabled:opacity-50',
        )}
        onClick={() => {
          handleConfigMode('general')
        }}
      >
        <EditPencil />

        <div className="flex w-full items-center justify-between">
          <p>Configurar estilos</p>
          <ArrowRight />
        </div>
      </button>

      <h4 className="my-6 font-extrabold font-manrope text-[12px] text-black-base uppercase leading-4">
        Elementos
      </h4>

      <div className="flex flex-col gap-4">
        {elementsConfigs.map(({ icon, label, value }) => (
          <button
            key={value}
            className={cn(
              'flex h-[56px] items-center gap-4 rounded-2xl bg-white px-4 disabled:cursor-not-allowed disabled:opacity-50',
            )}
            onClick={() => {
              handleConfigMode(value)
            }}
            disabled={!hasProduct && ['buttons', 'order-bumps'].includes(value)}
          >
            {icon}
            <div className="flex w-full items-center justify-between">
              <p>{label}</p>
              <ArrowRight />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

type ConfigCheckoutContainerProps = {
  configMode: ConfigCheckoutModeTypes
}

const configComponents = {
  index: null,
  general: <GeneralStylesCheckout />,
  steps: <CheckoutSteps />,
  product: <CheckoutProduct />,
  address: <CheckoutAddress />,
  'payment-methods': <CheckoutPayments />,
  history: <CheckoutSummary />,
  'order-bumps': <CheckoutOrderBump />,
  buttons: <CheckoutButton />,
  loading: <CheckoutLoader />,
}

export const ConfigCheckoutContainer = ({ configMode }: ConfigCheckoutContainerProps) => {
  return configComponents[configMode]
}
