import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import { useEffect, useState } from 'react'
import * as PropertyField from '@/entities/editor/ui/property-field'
import type { Option } from '@/shared/model/contracts'

type BorderRadiusTypes = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'

export interface EditorBorderRadiusFieldProps {
  topLeft: string
  topRight: string
  bottomLeft: string
  bottomRight: string
  handleChange: (path: BorderRadiusTypes, value: string) => void
}

export function EditorBorderRadiusFieldCheckout({
  bottomLeft,
  bottomRight,
  topLeft,
  topRight,
  handleChange,
}: EditorBorderRadiusFieldProps) {
  const [selectAllCorners, setSelectAllCorners] = useState<boolean>(false)

  const handleSelect = (propertyRadius: BorderRadiusTypes, value: string) => {
    if (!selectAllCorners) {
      handleChange('topRight', value)
      handleChange('topLeft', value)
      handleChange('bottomRight', value)
      handleChange('bottomLeft', value)
    } else {
      handleChange(propertyRadius, value || '0px')
    }
  }

  const handleClearAll = () => {
    handleChange('topRight', '0px')
    handleChange('topLeft', '0px')
    handleChange('bottomRight', '0px')
    handleChange('bottomLeft', '0px')
  }

  const valueProperty = (value: string) => {
    return Number.parseInt(value, 10) || 0
  }

  useEffect(() => {
    if (topRight || topLeft || bottomRight || bottomLeft) {
      setSelectAllCorners(true)
    }
  }, [])

  const RadiusTraitContainer = (label: string, jsx: JSX.Element) => {
    return (
      <div className="mb-5 flex w-full items-center gap-5 px-5">
        <p className="flex w-[134px] font-semibold text-gray-900 text-xs">
          {label}

          {/* {canClear && (
						<button
							className='ml-2 hover:text-red-500'
							onClick={() => styleProperty.clear()}
						>
							<Icon path={mdiClose} size={0.7} />
						</button>
					)} */}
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
          <PropertyField.HorizontalSlider
            value={valueProperty(topRight)}
            min={0}
            max={200}
            step={1}
            onChange={(newValue, unit) => {
              handleSelect('topRight', `${newValue}${unit}`)
            }}
            units={['px']}
            defaultUnit={'px'}
          />,
        )
      ) : (
        <>
          {RadiusTraitContainer(
            'Canto superior direito',
            <PropertyField.HorizontalSlider
              value={valueProperty(topRight)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect('topRight', `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto superior esquerdo',
            <PropertyField.HorizontalSlider
              value={valueProperty(topLeft)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect('topLeft', `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto inferior direito',
            <PropertyField.HorizontalSlider
              value={valueProperty(bottomRight)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect('bottomRight', `${newValue}${unit}`)
              }}
              units={['px']}
              defaultUnit={'px'}
            />,
          )}

          {RadiusTraitContainer(
            'Canto inferior esquerdo',
            <PropertyField.HorizontalSlider
              value={valueProperty(bottomLeft)}
              min={0}
              max={100}
              step={1}
              onChange={(newValue, unit) => {
                handleSelect('bottomLeft', `${newValue}${unit}`)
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
              type="button"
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
