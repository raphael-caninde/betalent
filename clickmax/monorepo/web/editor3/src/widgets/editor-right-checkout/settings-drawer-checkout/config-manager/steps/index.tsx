import { useEditor } from '@grapesjs/react'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import * as PropertyField from '@/entities/editor/ui/property-field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutSteps = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const editor = useEditor()

  const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
    ?.options

  const colorActiveState = checkoutSnapshot.steps.color.state
  const stepsLength = checkoutSnapshot.steps.stepsLength

  return (
    <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
      <div className="flex flex-col gap-4 px-4">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Quantidade de etapas</h3>
        <div className="flex flex-col gap-4">
          <PropertyField.OptionsCondensedCheckout
            options={[
              { id: '1', label: '1 etapa' },
              { id: '2', label: '2 etapas' },
              { id: '3', label: '3 etapas' },
            ].map(({ id, label }) => ({
              label: label || id,
              value: id,
            }))}
            onSelect={(e) => {
              return checkoutActions.setValue('steps.stepsLength', e)
            }}
            selected={checkoutSnapshot.steps.stepsLength}
          />

          {stepsLength !== '1' && (
            <CheckoutContainerConfigs
              name="Orientação"
              elementToRender={
                <Select
                  value={checkoutSnapshot.steps.orientation}
                  options={[
                    { value: 'horizontal', label: 'Horizontal' },
                    { value: 'vertical', label: 'Vertical' },
                    { value: 'hidden', label: 'Escondido' },
                  ]}
                  onValueChange={(e) => {
                    checkoutActions.setValue('steps.orientation', e)
                  }}
                />
              }
            />
          )}
        </div>
      </div>

      {stepsLength !== '1' && (
        <>
          <PropertyAccordion summary="Estilo de abas" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Estilo"
              elementToRender={
                <Select
                  value={checkoutSnapshot.steps.stepperStyle}
                  options={[
                    { value: 'side-arrow', label: 'Setas laterais' },
                    { value: 'emphasis', label: 'Destaque' },
                    { value: 'bottom-arrow', label: 'Seta abaixo' },
                    { value: 'no-arrow', label: 'Sem seta' },
                  ]}
                  onValueChange={(e) => {
                    checkoutActions.setValue('steps.stepperStyle', e)
                  }}
                />
              }
            />
          </PropertyAccordion>
          <PropertyAccordion summary="Título" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Etapa 1"
              elementToRender={
                <Input
                  type="text"
                  value={checkoutSnapshot.steps.title.step1}
                  onChange={(e) => {
                    checkoutActions.setValue('steps.title.step1', e.target.value)
                  }}
                />
              }
            />
            {stepsLength === '3' ? (
              <CheckoutContainerConfigs
                name="Etapa 2"
                elementToRender={
                  <Input
                    value={checkoutSnapshot.steps.title.step2}
                    onChange={(e) => {
                      checkoutActions.setValue('steps.title.step2', e.target.value)
                    }}
                  />
                }
              />
            ) : null}

            <CheckoutContainerConfigs
              name="Etapa 3"
              elementToRender={
                <Input
                  value={checkoutSnapshot.steps.title.step3}
                  onChange={(e) => {
                    checkoutActions.setValue('steps.title.step3', e.target.value)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho"
              elementToRender={
                <PropertyField.HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.steps.title.width}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('steps.title.width', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho do número"
              elementToRender={
                <PropertyField.HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.steps.title.numberWidth}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('steps.title.numberWidth', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
          </PropertyAccordion>
          <div>
            <div className="flex items-center justify-between border-gray-300 border-t px-4 py-6">
              <h3 className="font-extrabold font-manrope text-xs uppercase">Subtítulos</h3>
              <Switch
                checked={checkoutSnapshot.steps.subtitle.show}
                onCheckedChange={(e) => {
                  checkoutActions.setValue('steps.subtitle.show', e)
                }}
              />
            </div>

            {checkoutSnapshot.steps.subtitle.show ? (
              <div className="flex flex-col gap-6 px-4">
                <CheckoutContainerConfigs
                  name="Etapa 1"
                  elementToRender={
                    <Input
                      value={checkoutSnapshot.steps.subtitle.step1}
                      onChange={(e) => {
                        checkoutActions.setValue('steps.subtitle.step1', e.target.value)
                      }}
                    />
                  }
                />
                {stepsLength === '3' ? (
                  <CheckoutContainerConfigs
                    name="Etapa 2"
                    elementToRender={
                      <Input
                        value={checkoutSnapshot.steps.subtitle.step2}
                        onChange={(e) => {
                          checkoutActions.setValue('steps.subtitle.step2', e.target.value)
                        }}
                      />
                    }
                  />
                ) : null}

                <CheckoutContainerConfigs
                  name="Etapa 3"
                  elementToRender={
                    <Input
                      value={checkoutSnapshot.steps.subtitle.step3}
                      onChange={(e) => {
                        checkoutActions.setValue('steps.subtitle.step3', e.target.value)
                      }}
                    />
                  }
                />
              </div>
            ) : null}
          </div>
          <PropertyAccordion summary="Cor" hasValue={false} contentClassName="px-4">
            <div className="mb-5">
              <PropertyField.OptionsCondensed
                options={[
                  { id: 'active', label: 'Etapa ativa' },
                  { id: 'inactive', label: 'Etapa inativa' },
                ].map(({ id, label }) => ({
                  label: label || id,
                  value: id,
                }))}
                onSelect={(e) => {
                  return checkoutActions.setValue('steps.color.state', e)
                }}
                selected={checkoutSnapshot.steps.color.state}
              />
            </div>

            <CheckoutContainerConfigs
              name="Fundo"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].background}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(`steps.color.${colorActiveState}.background`, e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Título"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].title}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(`steps.color.${colorActiveState}.title`, e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Subtítulo"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].subtitle}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(`steps.color.${colorActiveState}.subtitle`, e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Fundo do número"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].backgroundNumber}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(
                      `steps.color.${colorActiveState}.backgroundNumber`,
                      e,
                    )
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Número"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].number}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(`steps.color.${colorActiveState}.number`, e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Seta"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.color[colorActiveState].arrow}
                  onValueChange={(e) => {
                    return checkoutActions.setValue(`steps.color.${colorActiveState}.arrow`, e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Botão voltar" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Familia"
              elementToRender={
                <Select
                  value={checkoutSnapshot.steps.returnButton.fontFamily}
                  options={
                    fontsDefault?.map((font) => ({
                      label: font.label,
                      value: font.id,
                    })) || []
                  }
                  onValueChange={(e) => {
                    checkoutActions.setValue('steps.returnButton.fontFamily', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho da fonte"
              elementToRender={
                <PropertyField.HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.steps.returnButton.fontSize}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('steps.returnButton.fontSize', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho do ícone"
              elementToRender={
                <PropertyField.HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.steps.returnButton.iconSize}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('steps.returnButton.iconSize', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.returnButton.color}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('steps.returnButton.color', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>
        </>
      )}

      <div>
        <div className="flex items-center justify-between px-4 py-6">
          <h3 className="font-extrabold font-manrope text-xs uppercase">Termo de privacidade</h3>
          <Switch
            checked={checkoutSnapshot.steps.showTerms}
            onCheckedChange={(e) => {
              checkoutActions.setValue('steps.showTerms', e)
            }}
          />
        </div>

        {checkoutSnapshot.steps.showTerms ? (
          <div className="px-4">
            <CheckoutContainerConfigs
              name="Texto"
              elementToRender={
                <Input
                  type="text"
                  value={checkoutSnapshot.steps.textTerm}
                  onChange={(e) => {
                    checkoutActions.setValue('steps.textTerm', e.target.value)
                  }}
                />
              }
            />

            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.steps.colorTerm}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('steps.colorTerm', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
