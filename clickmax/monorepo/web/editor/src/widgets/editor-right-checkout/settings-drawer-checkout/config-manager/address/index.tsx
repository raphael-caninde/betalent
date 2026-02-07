import { Input } from '@/shared/ui/input'
import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutAddress = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  return (
    <div className="overflow-auto px-4 py-6">
      <div>
        <div className="flex items-center justify-between py-6">
          <h3 className="font-extrabold font-manrope text-xs uppercase">Título de categoria</h3>
          <Switch
            checked={checkoutSnapshot.address.showAddress}
            onCheckedChange={(e) => {
              checkoutActions.setValue('address.showAddress', e)
            }}
          />
        </div>

        {checkoutSnapshot.product.categoryTitle.show ? (
          <div>
            <CheckoutContainerConfigs
              name="Texto"
              elementToRender={
                <Input
                  type="text"
                  value={checkoutSnapshot.address.titleText}
                  onChange={(e) => {
                    checkoutActions.setValue('address.titleText', e.target.value)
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
