import { useEditor } from '@grapesjs/react'
import { useState } from 'react'
import { tv } from 'tailwind-variants'
import { RawIcons } from '@/entities/editor/lib/raw-icons'
import { EditorBorderFieldCheckout } from '@/entities/editor/ui/editor-border-field-checkout'
import { EditorBorderRadiusFieldCheckout } from '@/entities/editor/ui/editor-border-radius-field-checkout'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import * as PropertyField from '@/entities/editor/ui/property-field'
import { HorizontalSlider } from '@/entities/editor/ui/property-field'
import { Select } from '@/shared/ui/select'
import * as Tabs from '@/shared/ui/tabs'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'

const styles = tv({
  slots: {
    itemContainer: 'mb-5 flex w-full items-center gap-5',
    itemLabel: 'flex w-[134px] text-xs font-semibold text-gray-900',
    clearButton: 'ml-2 hover:text-red-500',
    item: 'w-full flex-1',
  },
})()

export const CheckoutContainerConfigs = ({
  elementToRender,
  name,
}: {
  elementToRender: JSX.Element
  canClear?: boolean
  name: string
  handleClearButton?: () => void
}) => {
  return (
    <div className={styles.itemContainer()}>
      <p className={styles.itemLabel()}>{name}</p>

      <div className={styles.item()}>{elementToRender}</div>
    </div>
  )
}

const tabs = [
  { value: 'container', label: 'Container' },
  { value: 'inputs', label: 'Campos' },
]

export const GeneralStylesCheckout = () => {
  const [selectedTab, setSelectedTab] = useState(tabs[0]!.value)

  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const editor = useEditor()

  const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
    ?.options

  return (
    <div className="h-[900px] overflow-auto">
      <div>
        <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
          <Tabs.List
            selectedValue={selectedTab}
            id="cm-right-checkout-sidebar-tablist"
            borderId="settings"
          >
            {tabs.map(({ label, value }, index) => (
              <Tabs.Trigger key={value} value={value} active={value === selectedTab} index={index}>
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
      </div>

      {selectedTab === 'container' ? (
        <>
          {/* <div className='flex h-[80px] items-center justify-between px-4'>
						<p className='font-manrope text-xs font-extrabold uppercase leading-4 text-black-base'>
							CTA NO TOPO
						</p>
						<Switch
							checked={checkoutSnapshot.general.showCTA}
							onCheckedChange={(e) => {
								checkoutActions.setValue('general.showCTA', e)
							}}
						/>
					</div> */}
          {/* {checkoutSnapshot.general.showCTA ? (
						<div className='h-[119px] w-full rounded-2xl bg-white'> CTA</div>
					) : null} */}
          {checkoutSnapshot.general.showCTA ? (
            <div className="px-4">
              <CheckoutContainerConfigs
                name="Familia"
                elementToRender={
                  <Select
                    value={checkoutSnapshot.general.cta.fontFamily}
                    options={
                      fontsDefault?.map((font) => ({
                        label: font.label,
                        value: font.id,
                      })) || []
                    }
                    onValueChange={(e) => {
                      checkoutActions.setValue('general.cta.fontFamily', e)
                    }}
                  />
                }
              />
              <CheckoutContainerConfigs
                name="Tamanho"
                elementToRender={
                  <HorizontalSlider
                    min={0}
                    max={100}
                    step={1}
                    value={checkoutSnapshot.general.cta.fontSize}
                    units={['px', '%']}
                    onChange={(value: string, unit: string): void => {
                      checkoutActions.setValue('general.cta.fontSize', `${value}${unit}`)
                    }}
                    defaultUnit={'px'}
                  />
                }
              />
              <CheckoutContainerConfigs
                name="Fundo"
                elementToRender={
                  <EditorColorPicker
                    value={checkoutSnapshot.general.cta.backgroundColor}
                    onValueChange={(e) => {
                      return checkoutActions.setValue('general.cta.backgroundColor', e)
                    }}
                    styleGuideColors={[]}
                  />
                }
              />
              <CheckoutContainerConfigs
                name="Cor"
                elementToRender={
                  <EditorColorPicker
                    value={checkoutSnapshot.general.cta.textColor}
                    onValueChange={(e) => {
                      return checkoutActions.setValue('general.cta.textColor', e)
                    }}
                    styleGuideColors={[]}
                  />
                }
              />
              <CheckoutContainerConfigs
                name="Cantos"
                elementToRender={
                  <HorizontalSlider
                    min={0}
                    max={100}
                    step={1}
                    value={checkoutSnapshot.general.cta.borders}
                    units={['px', '%']}
                    onChange={(value: string, unit: string): void => {
                      checkoutActions.setValue('general.cta.borders', `${value}${unit}`)
                    }}
                    defaultUnit={'px'}
                  />
                }
              />
            </div>
          ) : null}

          <PropertyAccordion summary="Tipografia do label" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Familia"
              elementToRender={
                <Select
                  value={checkoutSnapshot.general.typography.fontFamily}
                  options={
                    fontsDefault?.map((font) => ({
                      label: font.label,
                      value: font.id,
                    })) || []
                  }
                  onValueChange={(e) => {
                    checkoutActions.setValue('general.typography.fontFamily', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Peso"
              elementToRender={
                <Select
                  value={checkoutSnapshot.general.typography.fontWeight}
                  options={[
                    { value: '400', label: 'Normal' },
                    { value: '500', label: 'Medium' },
                    { value: '600', label: 'Semi-bold' },
                    { value: '700', label: 'Bold' },
                    { value: '800', label: 'Extra-bold' },
                  ]}
                  onValueChange={(e) => {
                    checkoutActions.setValue('general.typography.fontWeight', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.typography.fontSize}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.typography.fontSize', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Espaço entre letras"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.typography.letterSpacing}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.typography.letterSpacing', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Altura da linha"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.typography.lineHeight}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.typography.lineHeight', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.typography.color}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.typography.color', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>
          <PropertyAccordion
            summary="Tamanho e espaçamento"
            hasValue={false}
            contentClassName="px-4"
          >
            <CheckoutContainerConfigs
              name="Largura"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.dimensions.width}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.dimensions.width', `${value}${unit}`)
                  }}
                  defaultUnit={'%'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Margens laterais"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.dimensions.marginX}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.dimensions.marginX', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
          </PropertyAccordion>
          <PropertyAccordion summary="Fundo" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.background.color}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.background.color', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Borda" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Estilo da borda"
              elementToRender={
                <EditorBorderFieldCheckout
                  borderBottom={checkoutSnapshot.general.border.borderBottom}
                  borderLeft={checkoutSnapshot.general.border.borderLeft}
                  borderRight={checkoutSnapshot.general.border.borderRight}
                  borderTop={checkoutSnapshot.general.border.borderTop}
                  handleChange={(position, value) => checkoutActions.setBorder(position, value)}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Estilo da borda"
              elementToRender={
                <PropertyField.OptionsCondensed
                  options={[
                    { id: 'solid', label: RawIcons.borderSolid },
                    { id: 'dashed', label: RawIcons.borderDashed },
                    { id: 'dotted', label: RawIcons.borderDotted },
                  ].map(({ id, label }) => ({
                    label: label || id,
                    value: id,
                  }))}
                  onSelect={(e) => {
                    return checkoutActions.setValue('general.border.borderStyle', e)
                  }}
                  selected={checkoutSnapshot.general.border.borderStyle}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.border.borderColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.border.borderColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Espessura da linha"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.border.borderWidth}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.border.borderWidth', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Cantos" hasValue={false} contentClassName="px-4">
            <EditorBorderRadiusFieldCheckout
              bottomLeft={checkoutSnapshot.general.borderRadius.bottomLeft}
              bottomRight={checkoutSnapshot.general.borderRadius.bottomRight}
              topLeft={checkoutSnapshot.general.borderRadius.topLeft}
              topRight={checkoutSnapshot.general.borderRadius.topRight}
              handleChange={(position, value) => checkoutActions.setBorderRadius(position, value)}
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Sombra" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Deslocamento-x"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.shadow.shadowX}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.shadow.shadowX', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Deslocamento-y"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.shadow.shadowY}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.shadow.shadowY', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Desfoque"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.shadow.shadowBlur}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.shadow.shadowBlur', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.shadow.shadowColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.shadow.shadowColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>
        </>
      ) : (
        <></>
      )}

      {selectedTab === 'inputs' ? (
        <>
          <PropertyAccordion summary="TÍTULO DE CATEGORIA" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Familia"
              elementToRender={
                <Select
                  value={checkoutSnapshot.general.inputs.typography.fontFamily}
                  options={
                    fontsDefault?.map((font) => ({
                      label: font.label,
                      value: font.id,
                    })) || []
                  }
                  onValueChange={(e) => {
                    checkoutActions.setValue('general.inputs.typography.fontFamily', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Peso"
              elementToRender={
                <Select
                  value={checkoutSnapshot.general.inputs.typography.fontWeight}
                  options={[
                    { value: '400', label: 'Normal' },
                    { value: '500', label: 'Medium' },
                    { value: '600', label: 'Semi-bold' },
                    { value: '700', label: 'Bold' },
                    { value: '800', label: 'Extra-bold' },
                  ]}
                  onValueChange={(e) => {
                    checkoutActions.setValue('general.inputs.typography.fontWeight', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.inputs.typography.fontSize}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue(
                      'general.inputs.typography.fontSize',
                      `${value}${unit}`,
                    )
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Espaço entre letras"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.inputs.typography.letterSpacing}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue(
                      'general.inputs.typography.letterSpacing',
                      `${value}${unit}`,
                    )
                  }}
                  defaultUnit={'px'}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.inputs.typography.fontColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.inputs.typography.fontColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor placeholder"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.inputs.typography.colorPlaceholder}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.inputs.typography.colorPlaceholder', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>
          <PropertyAccordion summary="Cor" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Fundo do campo"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.inputs.color.backgroundColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.inputs.color.backgroundColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Campo ativo"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.inputs.color.backgroundActiveColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.inputs.color.backgroundActiveColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Borda" hasValue={false} contentClassName="px-4">
            <CheckoutContainerConfigs
              name="Estilo da borda"
              elementToRender={
                <EditorBorderFieldCheckout
                  borderBottom={checkoutSnapshot.general.inputs.border.borderBottom}
                  borderLeft={checkoutSnapshot.general.inputs.border.borderLeft}
                  borderRight={checkoutSnapshot.general.inputs.border.borderRight}
                  borderTop={checkoutSnapshot.general.inputs.border.borderTop}
                  handleChange={(position, value) =>
                    checkoutActions.setBorderInputs(position, value)
                  }
                />
              }
            />
            <CheckoutContainerConfigs
              name="Estilo da borda"
              elementToRender={
                <PropertyField.OptionsCondensed
                  options={[
                    { id: 'solid', label: RawIcons.borderSolid },
                    { id: 'dashed', label: RawIcons.borderDashed },
                    { id: 'dotted', label: RawIcons.borderDotted },
                  ].map(({ id, label }) => ({
                    label: label || id,
                    value: id,
                  }))}
                  onSelect={(e) => {
                    return checkoutActions.setValue('general.inputs.border.borderStyle', e)
                  }}
                  selected={checkoutSnapshot.general.inputs.border.borderStyle}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cor"
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.general.inputs.border.borderColor}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('general.inputs.border.borderColor', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Espessura da linha"
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.general.inputs.border.borderWidth}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('general.inputs.border.borderWidth', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
          </PropertyAccordion>

          <PropertyAccordion summary="Cantos" hasValue={false} contentClassName="px-4">
            <EditorBorderRadiusFieldCheckout
              bottomLeft={checkoutSnapshot.general.inputs.borderRadius.bottomLeft}
              bottomRight={checkoutSnapshot.general.inputs.borderRadius.bottomRight}
              topLeft={checkoutSnapshot.general.inputs.borderRadius.topLeft}
              topRight={checkoutSnapshot.general.inputs.borderRadius.topRight}
              handleChange={(position, value) =>
                checkoutActions.setBorderRadiusInput(position, value)
              }
            />
          </PropertyAccordion>
        </>
      ) : null}
    </div>
  )
}
