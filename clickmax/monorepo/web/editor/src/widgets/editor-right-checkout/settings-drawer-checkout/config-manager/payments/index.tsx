import { Input } from '@/shared/ui/input'
import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutPayments = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  return (
    <div className="overflow-auto py-6">
      {/* <div className='flex items-center justify-between px-4 py-6'>
				<h3 className='font-manrope text-xs font-extrabold uppercase'>
					Cartão de crédito
				</h3>
				<Switch
					checked={checkoutSnapshot.payments.showCreditCard}
					onCheckedChange={(e) => {
						checkoutActions.setValue('payments.showCreditCard', e)
					}}
				/>
			</div>
			<div className='flex items-center justify-between border-t border-gray-300 px-4 py-6'>
				<h3 className='font-manrope text-xs font-extrabold uppercase'>
					Mostrar bandeiras aceitas
				</h3>
				<Switch
					checked={checkoutSnapshot.payments.showFlagsCreditCard}
					onCheckedChange={(e) => {
						checkoutActions.setValue('payments.showFlagsCreditCard', e)
					}}
				/>
			</div>
			<div className='flex items-center justify-between border-t border-gray-300 px-4 py-6'>
				<h3 className='font-manrope text-xs font-extrabold uppercase'>
					Mostrar prévia do cartão
				</h3>
				<Switch
					checked={checkoutSnapshot.payments.showPreviewCreditCard}
					onCheckedChange={(e) => {
						checkoutActions.setValue('payments.showPreviewCreditCard', e)
					}}
				/>
			</div>
			<div className='flex items-center justify-between border-t border-gray-300 px-4 py-6'>
				<h3 className='font-manrope text-xs font-extrabold uppercase'>Pix</h3>
				<Switch
					checked={checkoutSnapshot.payments.showPix}
					onCheckedChange={(e) => {
						checkoutActions.setValue('payments.showPix', e)
					}}
				/>
			</div>
			<div className='flex items-center justify-between border-t border-gray-300 px-4 py-6'>
				<h3 className='font-manrope text-xs font-extrabold uppercase'>
					Boleto
				</h3>
				<Switch
					checked={checkoutSnapshot.payments.showTicket}
					onCheckedChange={(e) => {
						checkoutActions.setValue('payments.showTicket', e)
					}}
				/>
			</div> */}

      <div>
        <div className="flex items-center justify-between border-gray-300 border-t px-4 py-6">
          <h3 className="font-extrabold font-manrope text-xs uppercase">Título de categoria</h3>
          <Switch
            checked={checkoutSnapshot.payments.showTitle}
            onCheckedChange={(e) => {
              checkoutActions.setValue('payments.showTitle', e)
            }}
          />
        </div>

        {checkoutSnapshot.payments.showTitle ? (
          <div className="px-4">
            <CheckoutContainerConfigs
              name="Texto"
              elementToRender={
                <Input
                  type="text"
                  value={checkoutSnapshot.payments.titleText}
                  onChange={(e) => {
                    checkoutActions.setValue('payments.titleText', e.target.value)
                  }}
                />
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
