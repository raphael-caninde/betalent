import NiceModal from '@ebay/nice-modal-react'
import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import type {
  Property,
  PropertyComposite,
  PropertyRadio,
  PropertySelect,
  PropertySlider,
  PropertyStack,
} from 'grapesjs'
import { tv } from 'tailwind-variants'
import { EditorBorderField } from '@/entities/editor/ui/editor-border-field'
import { EditorBorderRadiusField } from '@/entities/editor/ui/editor-border-radius-field'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import * as PropertyField from '@/entities/editor/ui/property-field'
import type { StyleGuide } from '@/entities/style-guide/model/contracts'
import type { ImageGalleryData } from '@/features/assets/image-gallery/ui'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface StylePropertyFieldProps {
  property: Property
  styleGuide: StyleGuide
}

const styles = tv({
  slots: {
    itemContainer: 'mb-5 flex w-full items-center gap-5 px-5',
    itemLabel: 'flex w-[134px] text-xs font-semibold text-gray-900',
    clearButton: 'ml-2 hover:text-red-500',
    item: 'w-full flex-1',
  },
})()

export function StylePropertyField({ property, styleGuide }: StylePropertyFieldProps) {
  function handleChange(value: string) {
    property.upValue(value)
  }

  function onChange(event: any) {
    handleChange(event.target.value)
  }

  const type = property.getType()
  const defaultValue = property.getDefaultValue()
  const hasValue = property.hasValue()
  const value = property.getValue()
  const canClear = property.canClear()
  const valueOrDefaultFallback = hasValue ? value : defaultValue

  const isDisabled = (valueString: string) => {
    return valueString !== 'none' && !valueString.includes('https')
  }

  const ClearButton = () => (
    <button className={styles.clearButton()} onClick={() => property.clear()}>
      <Icon path={mdiClose} size={0.7} />
    </button>
  )

  let elementToRender: JSX.Element | JSX.Element[] = (
    <Input value={valueOrDefaultFallback} onChange={onChange} />
  )

  switch (type) {
    case 'radio':
      {
        const radioProp = property as PropertyRadio
        const hasTooltip = property?.attributes?.info === 'show-tooltip'

        elementToRender = hasTooltip ? (
          <PropertyField.OptionsCondensedTooltip
            options={radioProp.getOptions().map(({ id, label, className, title }) => ({
              label: label || id,
              value: id,
              className,
              tooltipMessage: title || '',
            }))}
            onSelect={handleChange}
            selected={valueOrDefaultFallback}
          />
        ) : (
          <PropertyField.OptionsCondensed
            options={radioProp.getOptions().map(({ id, label, className }) => ({
              label: label || id,
              value: id,
              className,
            }))}
            onSelect={handleChange}
            selected={valueOrDefaultFallback}
          />
        )
      }
      break
    case 'select':
      {
        const selectProp = property as PropertySelect

        const regex = /[0-9]/
        const backgroundImageValue = regex.test(valueOrDefaultFallback)
          ? 'auto'
          : valueOrDefaultFallback

        elementToRender = (
          <Select
            value={
              property.id === 'background-size' ? backgroundImageValue : valueOrDefaultFallback
            }
            options={selectProp
              .getOptions()
              .map(({ id, label }) => ({ label: label || id, value: id }))}
            onValueChange={handleChange}
          />
        )
      }
      break
    case 'slider':
    case 'number':
      {
        const sliderProp = property as PropertySlider
        elementToRender = (
          <PropertyField.HorizontalSlider
            value={valueOrDefaultFallback || 0}
            min={sliderProp.getMin()}
            max={sliderProp.getMax()}
            step={sliderProp.getStep()}
            onChange={(newValue, unit) => handleChange(`${newValue}${unit}`)}
            units={sliderProp.getUnits()}
            defaultUnit={sliderProp.getUnit()}
          />
        )
      }
      break
    case 'file':
      {
        elementToRender = (
          <div className="flex flex-col items-center gap-3">
            {value && value !== defaultValue && (
              <div
                className="inline-block h-[50px] w-[50px] cursor-pointer rounded bg-center bg-cover"
                style={{ backgroundImage: `url("${value as string}")` }}
                onClick={() => handleChange('')}
              />
            )}
            <button
              type="button"
              onClick={() => undefined}
              className="w-full rounded border px-2 py-1"
            >
              Escolha um arquivo
            </button>
          </div>
        )
      }
      break
    case 'composite':
      {
        const compositeProp = property as PropertyComposite
        elementToRender = property.isDetached() ? (
          property.getName() === 'Bordas' ? (
            <EditorBorderField property={property} />
          ) : (
            <EditorBorderRadiusField property={property} />
          )
        ) : (
          compositeProp
            .getProperties()
            .map((prop) => (
              <StylePropertyField key={prop.getId()} property={prop} styleGuide={styleGuide} />
            ))
        )
      }
      break
    case 'stack':
      {
        const stackProp = property as PropertyStack

        elementToRender = stackProp
          .getProperties()
          .map((prop) => (
            <StylePropertyField key={prop.getId()} property={prop} styleGuide={styleGuide} />
          ))
      }
      break
    case 'color':
      {
        elementToRender = (
          <EditorColorPicker
            onValueChange={handleChange}
            value={valueOrDefaultFallback || ''}
            side="left"
            sideOffset={182}
            styleGuideColors={Object.values(styleGuide.colors)}
          />
        )
      }
      break
    case 'image':
      elementToRender = (
        <>
          <div className={styles.itemContainer()}>
            <p className={styles.itemLabel()}>Imagem de fundo</p>

            <div className={styles.item()}>
              <PropertyField.UploadImage
                onClick={() => {
                  void (async () => {
                    const data: ImageGalleryData | undefined = await NiceModal.show('image-gallery')

                    if (!data) return

                    handleChange(data.src)
                  })()
                }}
              >
                Adicionar imagem
              </PropertyField.UploadImage>
            </div>
          </div>

          <div className={styles.itemContainer()}>
            <p className={styles.itemLabel()}>
              URL da imagem
              {canClear && <ClearButton />}
            </p>

            <div className={styles.item()}>
              <PropertyField.UrlInput
                value={valueOrDefaultFallback === 'none' ? '' : valueOrDefaultFallback}
                onChange={handleChange}
                disabled={isDisabled(valueOrDefaultFallback)}
              />
            </div>
          </div>
        </>
      )
      break
    case 'position':
      elementToRender = (
        <PropertyField.Position value={valueOrDefaultFallback} onChange={handleChange} />
      )
      break
  }

  if (type === 'composite' && property.getId() === 'radius') return elementToRender

  if (['composite', 'stack', 'image'].includes(type) && !property.isDetached?.())
    return elementToRender

  return (
    <div className={styles.itemContainer()}>
      <p className={styles.itemLabel()}>
        {property.getLabel()}

        {canClear && <ClearButton />}
      </p>

      <div className={styles.item()}>{elementToRender}</div>
    </div>
  )
}
