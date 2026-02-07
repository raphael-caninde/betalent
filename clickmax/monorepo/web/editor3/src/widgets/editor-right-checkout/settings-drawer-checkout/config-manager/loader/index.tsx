import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import { Input } from '@/shared/ui/input'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutLoader = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  return (
    <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
      <PropertyAccordion summary="Botão de carregamento" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Texto"
          elementToRender={
            <Input
              type="text"
              value={checkoutSnapshot.loader.titleText}
              onChange={(e) => {
                checkoutActions.setValue('loader.titleText', e.target.value)
              }}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor do texto"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.loader.colorText}
              onValueChange={(e) => {
                return checkoutActions.setValue('loader.colorText', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor do botão"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.loader.buttonColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('loader.buttonColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor do ícone 1"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.loader.iconColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('loader.iconColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor do ícone 2"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.loader.iconColor2}
              onValueChange={(e) => {
                return checkoutActions.setValue('loader.iconColor2', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
      </PropertyAccordion>
    </div>
  )
}
