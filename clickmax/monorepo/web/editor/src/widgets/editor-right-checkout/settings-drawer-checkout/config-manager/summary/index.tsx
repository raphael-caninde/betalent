import { CardSelect } from '@/shared/ui/card-select'
import * as Icons from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'

import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutSummary = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  return (
    <div className="overflow-auto py-6">
      <div className="flex items-center justify-between px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Mostrar resumo</h3>
        <Switch
          checked={checkoutSnapshot.summary.showSummary}
          onCheckedChange={(e) => {
            checkoutActions.setValue('summary.showSummary', e)
          }}
        />
      </div>

      {checkoutSnapshot.summary.showSummary ? (
        <>
          <div className="flex flex-col gap-4 border-t border-t-gray-300 px-4 py-6">
            <h3 className="font-extrabold font-manrope text-xs uppercase">Estilo do resumo</h3>
            <CardSelect
              onSelect={(value) => {
                checkoutActions.setValue('summary.summaryStyle', value)
              }}
              options={[
                {
                  icon: <Icons.MenuList />,
                  label: 'Aberto',
                  value: 'open',
                },
                {
                  icon: <Icons.MenuListDrop />,
                  label: 'Resumido',
                  value: 'summary',
                },
              ]}
              value={checkoutSnapshot.summary.summaryStyle}
            />
          </div>

          <div>
            <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
              <h3 className="font-extrabold font-manrope text-xs uppercase">Título de categoria</h3>
              <Switch
                checked={checkoutSnapshot.summary.showCategoryTitle}
                onCheckedChange={(e) => {
                  checkoutActions.setValue('summary.showCategoryTitle', e)
                }}
              />
            </div>

            {checkoutSnapshot.summary.showCategoryTitle ? (
              <div className="px-4">
                <CheckoutContainerConfigs
                  name="Texto"
                  elementToRender={
                    <Input
                      type="text"
                      value={checkoutSnapshot.summary.titleText}
                      onChange={(e) => {
                        checkoutActions.setValue('summary.titleText', e.target.value)
                      }}
                    />
                  }
                />
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}
