// TODO: estender tipagens do grapes

import NiceModal from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import type { Component, Trait } from 'grapesjs'
import { Devices, extractValues } from '@/entities/editor/lib/traits-helpers'
import { EditorAssetSelect } from '@/entities/editor/ui/editor-asset-select'
import { EditorCheckmarkOrderBumpField } from '@/entities/editor/ui/editor-chekmark-order-bump-field'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { EditorColumnField } from '@/entities/editor/ui/editor-column-field'
import { EditorTraitStackField } from '@/entities/editor/ui/editor-trait-stack-field'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import * as PropertyField from '@/entities/editor/ui/property-field'
import { IconsSelector } from '@/entities/icon/ui/icons-selector'
import type { StyleGuide } from '@/entities/style-guide/model/contracts'
import type { ImageGalleryData } from '@/features/assets/image-gallery/ui'
import type { Option } from '@/shared/model/contracts'
import { Input } from '@/shared/ui/input'
import { MultiSelect, Select } from '@/shared/ui/select'
import { TimeCountdown } from '@/shared/ui/time-countdown'

interface StylePropertyFieldProps {
  trait: Trait
  allComponents: Array<Component>
  styleGuide: StyleGuide
}

export function TraitPropertyField({ trait, allComponents, styleGuide }: StylePropertyFieldProps) {
  const editor = useEditor()

  if (trait.attributes.hidden) return null

  const type = trait.getType()
  const defaultValue = trait.getDefault()
  const value = trait.getValue()
  const placeholder = trait.attributes.placeholder
  const renderElementRaw = [
    'group-divider',
    'collapsible',
    'column-select',
    'select-orderBump',
    'assets',
    'time-countdown',
  ].includes(type)
  const hideLabel = ['checkbox'].includes(type)
  const attributes = trait.attributes

  const disabled = trait.attributes.disabled
  const description = trait.attributes.description
  const traitTarget = trait.target
  const isStyle = trait.get('isStyle')
  const selectedDevice = editor.Devices.getSelected()?.id || Devices.desktop
  const originalValueOrDefault = value ? value : defaultValue
  const valueOrDefault = (() => {
    if (isStyle) {
      return originalValueOrDefault[selectedDevice]
    }

    return originalValueOrDefault || ''
  })()

  const isDesktop = selectedDevice === Devices.desktop

  const canClear = (() => {
    if (value === '') return false

    if (isStyle) {
      if (!isDesktop && value[Devices.desktop] === value[Devices.mobile]) return false

      return value[selectedDevice] !== defaultValue[selectedDevice]
    }

    return defaultValue === '' ? trait.hasChanged() : defaultValue !== value
  })()

  function handleChange(newValue: string) {
    if (isStyle) {
      onStyleChange(newValue, '')
      return
    }

    trait.setValue(newValue)
  }

  function onChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    handleChange(event.target.value)
  }

  function handleResetDefault() {
    let newValue = defaultValue
    const anotherKey = isDesktop ? Devices.mobile : Devices.desktop

    if (isStyle) {
      const bothKeysHaveSameTheValue =
        originalValueOrDefault[Devices.desktop] === originalValueOrDefault[Devices.mobile]

      newValue = {
        [selectedDevice]: isDesktop ? defaultValue[Devices.desktop] : value[Devices.desktop],
        [anotherKey]:
          isDesktop && bothKeysHaveSameTheValue ? defaultValue[Devices.desktop] : value[anotherKey],
        remove: true,
      }
    }

    trait.setValue(newValue)
  }

  let elementToRender = (
    <Input
      key={valueOrDefault ? traitTarget.getId() : `${traitTarget.getId()}-empty`}
      placeholder={placeholder}
      defaultValue={valueOrDefault}
      value={valueOrDefault}
      onChange={onChange}
      disabled={disabled}
      {...trait.attributes.attributes?.inputProps}
    />
  )

  const componentsToList = allComponents.filter((component) => {
    if (
      traitTarget.attributes.type === 'cm-video-player' &&
      component.attributes.type === 'cm-video'
    ) {
      return false
    }

    return component.getId() !== traitTarget.getId()
  })

  function handleSelectHover(hovered: boolean, componentId: string) {
    const component = componentsToList.find((model) => model.getId() === componentId)

    if (!component) return

    editor.Layers.setLayerData(component, { hovered })
  }

  function onStyleChange(newValue: string, unit: string) {
    const formattedValue = `${newValue}${unit === '-' ? '' : unit}`

    const parsedValue = (() => {
      if (!isStyle) {
        return formattedValue
      }

      if (
        isDesktop &&
        originalValueOrDefault[Devices.mobile] === originalValueOrDefault[Devices.desktop]
      ) {
        return {
          [Devices.mobile]: formattedValue,
          [Devices.desktop]: formattedValue,
        }
      }

      return {
        ...originalValueOrDefault,
        [selectedDevice]: formattedValue,
        remove: undefined,
      } as Record<string, string>
    })()

    trait.setValue(parsedValue)
  }

  switch (type) {
    case 'upload-image': {
      elementToRender = (
        <PropertyField.UploadImage
          onClick={() => {
            void (async () => {
              const data: ImageGalleryData | undefined = await NiceModal.show('image-gallery')

              if (!data) return

              editor.getSelected()?.addAttributes(data)
            })()
          }}
        >
          {attributes.labelButton}
        </PropertyField.UploadImage>
      )
      break
    }
    case 'date': {
      elementToRender = (
        <Input
          placeholder={placeholder}
          value={valueOrDefault}
          onChange={onChange}
          type="date"
          min={new Date().toISOString().split('T')[0]}
        />
      )
      break
    }
    case 'time': {
      elementToRender = (
        <Input
          placeholder={placeholder}
          onChange={onChange}
          key={valueOrDefault ? traitTarget.getId() : `${traitTarget.getId()}-empty`}
          defaultValue={valueOrDefault}
          type="time"
        />
      )
      break
    }
    case 'time-countdown': {
      elementToRender = (
        <TimeCountdown
          placeholder={placeholder}
          key={valueOrDefault ? traitTarget.getId() : `${traitTarget.getId()}-empty`}
          defaultValue={valueOrDefault}
          traitLabel={trait.getLabel()}
          canClear={canClear}
          handleResetDefault={handleResetDefault}
          trait={trait}
        />
      )
      break
    }
    case 'group-divider': {
      const nestedTraits = trait.attributes.nestedTraits || []

      elementToRender = (
        <>
          <PropertyField.GroupDivider>{trait.getLabel()}</PropertyField.GroupDivider>

          {nestedTraits.map((nestedTrait) => (
            <TraitPropertyField
              trait={nestedTrait}
              key={nestedTrait.getId()}
              allComponents={allComponents}
              styleGuide={styleGuide}
            />
          ))}
        </>
      )
      break
    }
    case 'collapsible': {
      const nestedTraits = trait.attributes.nestedTraits || []

      elementToRender = (
        <PropertyAccordion
          summary={trait.getLabel()}
          hasValue={
            !!nestedTraits.find(
              (nestedTrait) => nestedTrait.getValue() !== nestedTrait.attributes.default,
            )
          }
        >
          {nestedTraits.map((nestedTrait) => (
            <TraitPropertyField
              trait={nestedTrait}
              key={nestedTrait.getId()}
              allComponents={allComponents}
              styleGuide={styleGuide}
            />
          ))}
        </PropertyAccordion>
      )
      break
    }
    case 'options': {
      elementToRender = (
        <PropertyField.OptionsCondensed
          options={(attributes.options || []) as unknown as Array<Option>}
          onSelect={handleChange}
          selected={valueOrDefault}
        />
      )
      break
    }
    case 'select':
      {
        elementToRender = (
          <div>
            <Select
              value={valueOrDefault}
              options={
                (attributes.options?.map(({ label, value: optionValue }) => ({
                  label,
                  value: optionValue as string,
                })) as Option[]) || []
              }
              onValueChange={handleChange}
              disabled={disabled}
            />
          </div>
        )
      }
      break
    case 'select-color':
      {
        const options: Array<PropertyField.ColorOption> = [
          {
            label: 'Sem fundo',
            value: '',
            color: '',
            className: 'text-gray-900',
          },
          {
            label: 'Fundo mais claro',
            color: styleGuide.colors.lightest,
            value: 'lightest',
            className: 'text-gray-900',
          },
          {
            label: 'Fundo claro',
            color: styleGuide.colors.light,
            value: 'light',
            className: 'text-gray-900',
          },
          {
            label: 'Fundo colorido',
            color: styleGuide.colors.colored,
            value: 'colored',
            className: 'text-[#111111]',
          },
          {
            label: 'Fundo escuro',
            color: styleGuide.colors.dark,
            value: 'dark',
            className: 'text-white',
          },
          {
            label: 'Fundo mais escuro',
            color: styleGuide.colors.darkest,
            value: 'darkest',
            className: 'text-white',
          },
        ]

        elementToRender = (
          <div>
            <PropertyField.SelectColor
              value={valueOrDefault}
              options={options}
              onValueChange={handleChange}
            />
          </div>
        )
      }
      break
    case 'select-component':
      {
        const options = componentsToList.map((component) => ({
          label: component.getName(),
          value: component.getId(),
        }))

        if (trait.attributes.attributes?.multiSelect) {
          const values = value ? value.split(',') : undefined

          elementToRender = (
            <MultiSelect
              values={values}
              options={options}
              placeholder="Nenhum escolhido"
              onValueChange={(newValues) => {
                handleChange(newValues.join(','))
              }}
              onItemMouseEnter={(newValue) => {
                handleSelectHover(true, newValue)
              }}
              onItemMouseLeave={(newValue) => {
                handleSelectHover(false, newValue)
              }}
            />
          )
        } else {
          options.unshift({ label: 'Nenhum', value: 'none' })

          elementToRender = (
            <Select
              value={valueOrDefault}
              options={options}
              onValueChange={(newValue) => {
                handleChange(newValue)
              }}
              onItemMouseEnter={(newValue) => {
                handleSelectHover(true, newValue)
              }}
              onItemMouseLeave={(newValue) => {
                handleSelectHover(false, newValue)
              }}
            />
          )
        }
      }
      break
    case 'slider':
      {
        const { unit: defaultUnit } = extractValues(valueOrDefault.toString())

        elementToRender = (
          <PropertyField.HorizontalSlider
            value={valueOrDefault || 0}
            min={attributes.min}
            max={attributes.max}
            step={attributes.step}
            onChange={(newValue, unit) => {
              if (isStyle) {
                onStyleChange(newValue, unit)
                return
              }

              handleChange(newValue)
            }}
            defaultUnit={defaultUnit || attributes.unit}
            units={attributes.units || [attributes.unit || 'px']}
          />
        )
      }
      break
    case 'color':
      {
        elementToRender = (
          <EditorColorPicker
            onValueChange={handleChange}
            value={valueOrDefault || ''}
            side="left"
            sideOffset={182}
            styleGuideColors={Object.values(styleGuide.colors)}
          />
        )
      }
      break
    case 'icon': {
      elementToRender = (
        <IconsSelector
          selectedValue={valueOrDefault}
          onSelect={(icon) => handleChange(icon.name)}
        />
      )
      break
    }
    case 'stack': {
      elementToRender = <EditorTraitStackField trait={trait} />
      break
    }
    case 'checkbox': {
      elementToRender = (
        <PropertyField.Checkbox
          label={trait.getLabel()}
          checked={Boolean(valueOrDefault)}
          id={String(trait.getId())}
          onChange={(newValue) => trait.setValue(newValue)}
        />
      )
      break
    }
    case 'url': {
      elementToRender = <PropertyField.UrlInput value={valueOrDefault} onChange={handleChange} />
      break
    }
    case 'number-select': {
      elementToRender = (
        <PropertyField.NumberSelector
          value={valueOrDefault}
          onChange={handleChange}
          max={attributes?.max || 0}
          min={attributes?.min || 0}
        />
      )
      break
    }
    case 'column-select': {
      elementToRender = (
        <EditorColumnField
          canClear={canClear}
          handleReset={handleResetDefault}
          label={trait.getLabel()}
          max={attributes?.max || 0}
          min={attributes?.min || 0}
          onChange={handleChange}
          value={valueOrDefault}
        />
      )
      break
    }

    case 'select-orderBump': {
      elementToRender = (
        <EditorCheckmarkOrderBumpField
          canClear={canClear}
          handleReset={handleResetDefault}
          label={trait.getLabel()}
          max={attributes?.max || 0}
          min={attributes?.min || 0}
          onChange={handleChange}
          value={valueOrDefault}
        />
      )
      break
    }

    case 'assets': {
      elementToRender = (
        <EditorAssetSelect
          canClear={canClear}
          handleReset={handleResetDefault}
          onChange={handleChange}
          label={trait.getLabel()}
          value={valueOrDefault}
        />
      )
      break
    }
  }

  return renderElementRaw ? (
    elementToRender
  ) : (
    <div className="mb-5 flex w-full items-start gap-5 px-5">
      <p className="flex min-h-10 w-[134px] items-center font-semibold text-gray-900 text-xs">
        {hideLabel ? null : (
          <>
            {trait.getLabel()}
            {canClear && (
              <button className="ml-2 hover:text-red-500" onClick={handleResetDefault}>
                <Icon path={mdiClose} size={0.7} />
              </button>
            )}
          </>
        )}
      </p>

      <div className="w-full flex-1">
        {elementToRender}
        {description && <p className="mt-2 font-semibold text-gray-600 text-xs">{description}</p>}
      </div>
    </div>
  )
}
