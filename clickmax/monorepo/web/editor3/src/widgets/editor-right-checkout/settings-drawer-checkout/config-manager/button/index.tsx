import { useEditor } from '@grapesjs/react'
import { RawIcons } from '@/entities/editor/lib/raw-icons'
import { EditorBorderFieldCheckout } from '@/entities/editor/ui/editor-border-field-checkout'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import {
  HorizontalSlider,
  OptionsCondensed,
  OptionsCondensedCheckout,
} from '@/entities/editor/ui/property-field'
import { CardSelect } from '@/shared/ui/card-select'
import * as Icons from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export const CheckoutButton = () => {
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const editor = useEditor()

  const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
    ?.options

  const buttonStyleState = checkoutSnapshot.buttons?.buttonStyle?.state
  const stepsLength = checkoutSnapshot.steps.stepsLength

  const stepsTextInput = () => {
    if (stepsLength === '1') {
      return (
        <div className="flex flex-col gap-6">
          <CheckoutContainerConfigs
            name="Etapa 1"
            canClear={false}
            elementToRender={
              <Input
                value={checkoutSnapshot.buttons.text.step3}
                onChange={(e) => {
                  checkoutActions.setValue('buttons.text.step3', e.target.value)
                }}
              />
            }
          />
        </div>
      )
    }

    if (stepsLength === '2') {
      return (
        <div className="flex flex-col gap-6">
          <CheckoutContainerConfigs
            name="Etapa 1"
            canClear={false}
            elementToRender={
              <Input
                value={checkoutSnapshot.buttons.text.step1}
                onChange={(e) => {
                  checkoutActions.setValue('buttons.text.step1', e.target.value)
                }}
              />
            }
          />

          <CheckoutContainerConfigs
            name="Etapa 2"
            canClear={false}
            elementToRender={
              <Input
                value={checkoutSnapshot.buttons.text.step3}
                onChange={(e) => {
                  checkoutActions.setValue('buttons.text.step3', e.target.value)
                }}
              />
            }
          />
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-6">
        <CheckoutContainerConfigs
          name="Etapa 1"
          canClear={false}
          elementToRender={
            <Input
              value={checkoutSnapshot.buttons.text.step1}
              onChange={(e) => {
                checkoutActions.setValue('buttons.text.step1', e.target.value)
              }}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Etapa 2"
          canClear={false}
          elementToRender={
            <Input
              value={checkoutSnapshot.buttons.text.step2}
              onChange={(e) => {
                checkoutActions.setValue('buttons.text.step2', e.target.value)
              }}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Etapa 3"
          canClear={false}
          elementToRender={
            <Input
              value={checkoutSnapshot.buttons.text.step3}
              onChange={(e) => {
                checkoutActions.setValue('buttons.text.step3', e.target.value)
              }}
            />
          }
        />
      </div>
    )
  }

  return (
    <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
      <div className="flex flex-col gap-4 px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Estilo do botão</h3>
        <CardSelect
          onSelect={(value) => {
            checkoutActions.setValue('buttons.style', value)
          }}
          options={[
            {
              icon: <Icons.CardSquare />,
              label: 'Quadrado',
              value: 'square',
            },
            {
              icon: <Icons.CardRounded />,
              label: 'Arredondado',
              value: 'rounded',
            },
            {
              icon: <Icons.CardCircle />,
              label: 'Redondo',
              value: 'circle',
            },
          ]}
          value={checkoutSnapshot.buttons.style}
        />
      </div>

      <div className="flex flex-col justify-between gap-6 border-gray-300 border-t px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Textos</h3>
        {stepsTextInput()}
      </div>

      <div className="flex flex-col gap-4 border-gray-300 border-t px-4 py-6">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold font-manrope text-xs uppercase">DOWNSELL</h3>
          <Switch
            checked={checkoutSnapshot.buttons.downsell.show}
            onCheckedChange={(e) => {
              checkoutActions.setValue('buttons.downsell.show', e)
            }}
          />
        </div>

        {checkoutSnapshot.buttons.downsell.show ? (
          <>
            <CheckoutContainerConfigs
              name="Texto"
              canClear={false}
              elementToRender={
                <Input
                  value={checkoutSnapshot.buttons.downsell.text}
                  onChange={(e) => {
                    checkoutActions.setValue('buttons.downsell.text', e.target.value)
                  }}
                />
              }
            />
            {/* 	<CheckoutContainerConfigs
							name='Ação ou URL'
							canClear={false}
							elementToRender={
								<Input
									value={checkoutSnapshot.buttons.downsell.url}
									onChange={(e) => {
										checkoutActions.setValue(
											'buttons.downsell.url',
											e.target.value
										)
									}}
								/>
							}
						/> */}
          </>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 border-gray-300 border-t px-4 py-6">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold font-manrope text-xs uppercase">Termos legais</h3>
          <Switch
            checked={checkoutSnapshot.buttons.legalTerms.show}
            onCheckedChange={(e) => {
              checkoutActions.setValue('buttons.legalTerms.show', e)
            }}
          />
        </div>

        {checkoutSnapshot.buttons.legalTerms.show ? (
          <>
            <CheckoutContainerConfigs
              name="Familia"
              canClear={false}
              elementToRender={
                <Select
                  value={checkoutSnapshot.buttons.legalTerms.fontFamily}
                  options={
                    fontsDefault?.map((font) => ({
                      label: font.label,
                      value: font.id,
                    })) || []
                  }
                  onValueChange={(e) => {
                    checkoutActions.setValue('buttons.legalTerms.fontFamily', e)
                  }}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Tamanho"
              canClear={false}
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.buttons.legalTerms.fontSize}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('buttons.legalTerms.fontSize', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />

            <CheckoutContainerConfigs
              name="Cor"
              canClear={false}
              elementToRender={
                <EditorColorPicker
                  value={checkoutSnapshot.buttons.legalTerms.color}
                  onValueChange={(e) => {
                    return checkoutActions.setValue('buttons.legalTerms.color', e)
                  }}
                  styleGuideColors={[]}
                />
              }
            />
            <CheckoutContainerConfigs
              name="Cantos"
              canClear={false}
              elementToRender={
                <HorizontalSlider
                  min={0}
                  max={100}
                  step={1}
                  value={checkoutSnapshot.buttons.legalTerms.rounded}
                  units={['px', '%']}
                  onChange={(value: string, unit: string): void => {
                    checkoutActions.setValue('buttons.legalTerms.rounded', `${value}${unit}`)
                  }}
                  defaultUnit={'px'}
                />
              }
            />
          </>
        ) : null}
      </div>

      {/* <div className='flex flex-col gap-4 border-t border-gray-300 px-4 py-6'>
				<div className='flex items-center justify-between'>
					<h3 className='font-manrope text-xs font-extrabold uppercase'>
						Redirecionar ao concluir
					</h3>
					<Switch
						checked={checkoutSnapshot.buttons.redirectOnFinish.show}
						onCheckedChange={(e) => {
							checkoutActions.setValue('buttons.redirectOnFinish.show', e)
						}}
					/>
				</div>

				{checkoutSnapshot.buttons.redirectOnFinish.show ? (
					<>
						<CheckoutContainerConfigs
							name='Ação ou URL'
							canClear={false}
							elementToRender={
								<Input
									value={checkoutSnapshot.buttons.redirectOnFinish.url}
									onChange={(e) => {
										checkoutActions.setValue(
											'buttons.redirectOnFinish.url',
											e.target.value
										)
									}}
								/>
							}
						/>
					</>
				) : null}
			</div> */}

      <PropertyAccordion summary="Estilo de botão" hasValue={false} contentClassName="px-4">
        <div className="mb-6">
          <OptionsCondensed
            options={[
              { label: 'Padrão', value: 'default', className: '' },
              { label: 'Hover', value: 'hover', className: '' },
              { label: 'Pressionado', value: 'pressed', className: '' },
            ]}
            onSelect={(e) => {
              checkoutActions.setValue('buttons.buttonStyle.state', e)
            }}
            selected={buttonStyleState}
          />
        </div>

        <CheckoutContainerConfigs
          name="Cor fundo"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].backgroundColor}
              onValueChange={(e) => {
                return checkoutActions.setValue(
                  `buttons.buttonStyle.${buttonStyleState}.backgroundColor`,
                  e,
                )
              }}
              styleGuideColors={[]}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Cor texto"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].textColor}
              onValueChange={(e) => {
                return checkoutActions.setValue(
                  `buttons.buttonStyle.${buttonStyleState}.textColor`,
                  e,
                )
              }}
              styleGuideColors={[]}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Familia"
          canClear={false}
          elementToRender={
            <Select
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].fontFamily}
              options={
                fontsDefault?.map((font) => ({
                  label: font.label,
                  value: font.id,
                })) || []
              }
              onValueChange={(e) => {
                checkoutActions.setValue(`buttons.buttonStyle.${buttonStyleState}.fontFamily`, e)
              }}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Peso"
          canClear={false}
          elementToRender={
            <Select
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].fontWeight}
              options={[
                { value: '400', label: 'Normal' },
                { value: '500', label: 'Medium' },
                { value: '600', label: 'Semi-bold' },
                { value: '700', label: 'Bold' },
                { value: '800', label: 'Extra-bold' },
              ]}
              onValueChange={(e) => {
                checkoutActions.setValue(`buttons.buttonStyle.${buttonStyleState}.fontWeight`, e)
              }}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Tamanho"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].fontSize}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue(
                  `buttons.buttonStyle.${buttonStyleState}.fontSize`,
                  `${value}${unit}`,
                )
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Espaço entre letras"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].letterSpacing}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue(
                  `buttons.buttonStyle.${buttonStyleState}.letterSpacing`,
                  `${value}${unit}`,
                )
              }}
              defaultUnit={'px'}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Caixa de texto"
          canClear={false}
          elementToRender={
            <OptionsCondensed
              options={[
                { value: 'none', label: '-' },
                { value: 'lowercase', label: 'aa' },
                { value: 'capitalize', label: 'Aa' },
                { value: 'uppercase', label: 'AA' },
              ]}
              onSelect={(e) => {
                checkoutActions.setValue(`buttons.buttonStyle.${buttonStyleState}.textTransform`, e)
              }}
              selected={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].textTransform}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Decoração"
          canClear={false}
          elementToRender={
            <OptionsCondensed
              options={[
                { value: 'none', label: '-' },
                { value: 'underline', label: RawIcons.underline },
                { value: 'overline', label: RawIcons.overline },
                { value: 'line-through', label: RawIcons.lineThrough },
              ]}
              onSelect={(e) => {
                checkoutActions.setValue(
                  `buttons.buttonStyle.${buttonStyleState}.textDecoration`,
                  e,
                )
              }}
              selected={checkoutSnapshot.buttons.buttonStyle[buttonStyleState].textDecoration}
            />
          }
        />
      </PropertyAccordion>

      <PropertyAccordion summary="Borda" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Estilo da borda"
          canClear={false}
          elementToRender={
            <EditorBorderFieldCheckout
              borderBottom={checkoutSnapshot.buttons.border.borderBottom}
              borderLeft={checkoutSnapshot.buttons.border.borderLeft}
              borderRight={checkoutSnapshot.buttons.border.borderRight}
              borderTop={checkoutSnapshot.buttons.border.borderTop}
              handleChange={(position, value) => checkoutActions.setBorder(position, value)}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Estilo da borda"
          canClear={false}
          elementToRender={
            <OptionsCondensedCheckout
              options={[
                { id: 'solid', label: RawIcons.borderSolid },
                { id: 'dashed', label: RawIcons.borderDashed },
                { id: 'dotted', label: RawIcons.borderDotted },
              ].map(({ id, label }) => ({
                label: label || id,
                value: id,
              }))}
              onSelect={(e) => {
                return checkoutActions.setValue('buttons.border.borderStyle', e)
              }}
              selected={checkoutSnapshot.buttons.border.borderStyle}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.buttons.border.borderColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('buttons.border.borderColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Espessura da linha"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.border.borderWidth}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.border.borderWidth', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
      </PropertyAccordion>

      <PropertyAccordion summary="Sombra do texto" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Deslocamento-x"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.textShadow.shadowX}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.textShadow.shadowX', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Deslocamento-y"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.textShadow.shadowY}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.textShadow.shadowY', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Desfoque"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.textShadow.shadowBlur}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.textShadow.shadowBlur', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.buttons.textShadow.shadowColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('buttons.textShadow.shadowColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
      </PropertyAccordion>

      <PropertyAccordion summary="Sombra" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Deslocamento-x"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.shadow.shadowX}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.shadow.shadowX', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Deslocamento-y"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.shadow.shadowY}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.shadow.shadowY', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Desfoque"
          canClear={false}
          elementToRender={
            <HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.buttons.shadow.shadowBlur}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('buttons.shadow.shadowBlur', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.buttons.shadow.shadowColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('buttons.shadow.shadowColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
      </PropertyAccordion>
    </div>
  )
}
