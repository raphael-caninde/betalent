import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import type { Property, PropertyProps } from 'grapesjs'
import { useEffect, useState } from 'react'
import * as PropertyField from '@/entities/editor/ui/property-field'
import type { Option } from '@/shared/model/contracts'

export interface EditorBorderRadiusFieldProps {
  property: Property
}

export function EditorBorderRadiusField({ property }: EditorBorderRadiusFieldProps) {
  const [selectAllCorners, setSelectAllCorners] = useState<boolean>(false)

  const allProperties: Property[] = property.getProperties()

  const [topRightProp, topLeftProp, bottomRightProp, bottomLeftProp, borderRadiusProp] =
    allProperties

  const topRight = topRightProp as Property
  const topLeft = topLeftProp as Property
  const bottomRight = bottomRightProp as Property
  const bottomLeft = bottomLeftProp as Property
  const borderRadius = borderRadiusProp as Property

  const handleSelect = (propertyRadius: Property, value: string) => {
    propertyRadius.upValue(value)
  }

  const handleClearAll = () => {
    topRight?.clear()
    topLeft?.clear()
    bottomRight?.clear()
    bottomLeft?.clear()
    borderRadius?.clear()
  }

  const valueProperty = (propertyRadius: Property) => {
    const defaultValue = propertyRadius?.getDefaultValue()
    const hasValue = propertyRadius?.hasValue()
    const value = propertyRadius?.getValue()

    const valueOrDefaultFallback = hasValue ? value : defaultValue

    return Number.parseFloat(valueOrDefaultFallback) || 0
  }

  useEffect(() => {
    if (
      valueProperty(topRight) ||
      valueProperty(topLeft) ||
      valueProperty(bottomRight) ||
      valueProperty(bottomLeft)
    ) {
      setSelectAllCorners(true)
    }
  }, [])

  const RadiusTraitContainer = (
    label: string,
    styleProperty: Property<PropertyProps>,
    jsx: JSX.Element,
  ) => {
    const canClear = styleProperty.canClear()

    return (
      <div className="mb-5 flex w-full items-center gap-5 px-5">
        <p className="flex w-[134px] font-semibold text-gray-900 text-xs">
          {label}

          {canClear && (
            <button className="ml-2 hover:text-red-500" onClick={() => styleProperty.clear()}>
              <Icon path={mdiClose} size={0.7} />
            </button>
          )}
        </p>

        <div className="w-full flex-1">{jsx}</div>
      </div>
    )
  }

  return (
    <div>
      {!selectAllCorners ? (
        RadiusTraitContainer(
          'Todos os cantos',
          borderRadius,
          <PropertyField.HorizontalSlider
            value={valueProperty(borderRadius)}
            min={0}
            max={200}
            step={1}
            onChange={(newValue, unit) => {
              handleSelect(borderRadius, `${newValue}${unit}`)
            }}
            units={['px']}
            defaultUnit={'px'}
          />,
        )
      ) : (
        <>
          {RadiusTraitContainer(
            'Canto superior direito',
            topRight,
            <PropertyField.HorizontalSlider
              value={valueProperty(topRight)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect(topRight, `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto superior esquerdo',
            topLeft,
            <PropertyField.HorizontalSlider
              value={valueProperty(topLeft)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect(topLeft, `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto inferior direito',
            bottomRight,
            <PropertyField.HorizontalSlider
              value={valueProperty(bottomRight)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect(bottomRight, `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto inferior esquerdo',
            bottomLeft,
            <PropertyField.HorizontalSlider
              value={valueProperty(bottomLeft)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect(bottomLeft, `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}
        </>
      )}

      <div className="mb-5 flex w-full items-center gap-5 px-5">
        <p className="flex w-[134px] font-semibold text-gray-900 text-xs">
          Bordas separadas
          {selectAllCorners && (
            <button
              className="ml-2 hover:text-red-500"
              onClick={() => {
                handleClearAll()
                setSelectAllCorners(false)
              }}
            >
              <Icon path={mdiClose} size={0.7} />
            </button>
          )}
        </p>

        <div className="w-full flex-1">
          <PropertyField.OptionsCondensed
            options={
              [
                { value: 'true', label: 'Habilitar' },
                { value: 'false', label: 'Desabilitar' },
              ] as Array<Option>
            }
            onSelect={(value) => {
              handleClearAll()
              setSelectAllCorners(value === 'true')
            }}
            selected={selectAllCorners.toString()}
          />
        </div>
      </div>
    </div>
  )
}
