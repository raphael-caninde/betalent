import type { Component, Editor, TraitProperties } from 'grapesjs'
import { toKebabCase } from '@/shared/lib/naming-helpers'
import type { DomComponentConfiguration } from '../model/contracts'

export enum Devices {
  desktop = 'desktop',
  mobile = 'mobilePortrait',
}

export function extractValues(value: string) {
  const match = value.match(/^([\d.]+)([a-zA-Z%]+)$/)
  if (match) {
    const [_, number, unit] = match
    return { number: Number.parseFloat(number!), unit }
  }
  return { number: undefined, unit: undefined }
}

export function getCssValue(
  value: string | number | Record<string, string | number>,
  selectedDevice: string,
) {
  if (typeof value === 'object') {
    return value[selectedDevice]!
  }

  return value
}

interface AddStyleToDesktopParams {
  component: Component
  style: Record<string, string>
}

export function addStyleToDesktop({ component, style }: AddStyleToDesktopParams) {
  const devices = component.em.Devices
  const previousSelectedDevice = devices.getSelected()?.id || Devices.desktop

  devices.select(Devices.desktop, { silent: true })

  component.addStyle(style)

  devices.select(previousSelectedDevice as string, {
    silent: true,
  })
}

interface RemoveStyleFromDesktopParams {
  component: Component
  style: string
}

export function removeStyleFromDesktop({ component, style }: RemoveStyleFromDesktopParams) {
  const devices = component.em.Devices
  const previousSelectedDevice = devices.getSelected()?.id

  devices.select(Devices.desktop, { silent: true })

  component.removeStyle(style)

  if (previousSelectedDevice) {
    devices.select(previousSelectedDevice as string, {
      silent: true,
    })
  }
}

interface addResponsiveStyleParams {
  component: Component
  value: Record<string, string>
  cssProperty: string
}

export function addResponsiveStyle({ component, value, cssProperty }: addResponsiveStyleParams) {
  const devices = component.em.Devices
  const selectedDevice = (devices.getSelected()?.id || Devices.desktop) as string
  const isDesktop = selectedDevice === Devices.desktop
  const newValue = getCssValue(value, selectedDevice).toString()

  // eu preciso do !important pois em algun casos o css do mobile possuia menos especificidade
  component.addStyle({
    [cssProperty]: isDesktop ? newValue : `${newValue} !important`,
  })

  if (isDesktop && value[Devices.mobile] === value[Devices.desktop]) {
    devices.select(Devices.mobile, { silent: true })
    component.addStyle({
      [cssProperty]: `${newValue} !important`,
    })
    devices.select(Devices.desktop, { silent: true })
  }
}

interface RemoveResponsiveStyleParams {
  component: Component
  value: Record<string, string>
  cssProperty: string
}

export function removeResponsiveStyle({
  component,
  value,
  cssProperty,
}: RemoveResponsiveStyleParams) {
  const devices = component.em.Devices
  const selectedDevice = devices.getSelected()?.id || Devices.desktop
  const isDesktop = selectedDevice === Devices.desktop

  component.removeStyle(cssProperty)

  if (isDesktop && value[Devices.desktop] === value[Devices.mobile]) {
    devices.select(Devices.mobile, { silent: true })
    component.removeStyle(cssProperty)
    devices.select(Devices.desktop, { silent: true })
  }

  return
}

interface HandleCssTraitParams {
  source?: Component
  target: Component
  traitName: string
  cssProperty: keyof CSSStyleDeclaration
  editor: Editor
}

export function handleCssTrait({
  target,
  source = target,
  traitName,
  cssProperty,
}: HandleCssTraitParams) {
  const cssPropertyToKebab = toKebabCase(cssProperty.toString())

  source.on(`change:${traitName}`, (_, value: Record<string, string>) => {
    const data = {
      component: target,
      cssProperty: cssPropertyToKebab,
      value,
    }

    if (value.remove) {
      removeResponsiveStyle(data)

      return
    }

    addResponsiveStyle(data)
  })
}

interface AddRuntimeTraitsParams {
  traits: Array<DomComponentConfiguration>
  component: Component
  editor: Editor
  sourceIndex: number
  // precisa ser passado para renderizar a nova trait como filho de outra
  parentName: string | undefined
  options?: unknown
}

export function addRuntimeTraits({
  traits,
  component,
  editor,
  sourceIndex,
  parentName,
  options,
}: AddRuntimeTraitsParams) {
  return traits.map((trait, index) => {
    const traitName = trait.config.name!
    const traitAlreadyExists = component.getTraitIndex(traitName) !== -1

    if (traitAlreadyExists) {
      return traitName
    }

    trait.config.parentName = parentName

    component.addTrait([trait.config], { at: sourceIndex + (index + 1) })
    trait.handler(component, editor, options)

    return traitName
  })
}

export function getTraitsFromOptions(options: Array<Record<string, any>>, value: string) {
  return (options.find((option) => option.value === value)?.traits ||
    []) as Array<DomComponentConfiguration>
}

export function getDefaultTraitsValue(traits: Array<TraitProperties>) {
  return traits.reduce((acc, currentTrait) => {
    return {
      ...acc,
      [currentTrait.name!]: currentTrait.default,
    }
  }, {}) as Record<string, unknown>
}

interface HandleStyleGuideTrait {
  attributeName: string
  component: Component
  traitName: string
  defaultValue?: string
}

export function handleStyleGuideTrait({
  attributeName,
  component,
  traitName,
  defaultValue,
}: HandleStyleGuideTrait) {
  component.on(`change:${traitName}`, (_, newValue) => {
    if (newValue === 'none') {
      component.removeAttributes(attributeName)

      return
    }

    component.addAttributes({
      [attributeName]: newValue,
    })
  })

  const valueFromAttributes: string | null = component.getAttributes()[attributeName]
  const traitValue = component.get(traitName)

  if (valueFromAttributes && valueFromAttributes !== traitValue) {
    component.set(traitName, valueFromAttributes)
  }

  if (!valueFromAttributes && !traitValue && defaultValue) {
    component.set(traitName, defaultValue)
  }
}

export function assembleTraitProperties(
  traits: Array<
    TraitProperties & {
      children?: Array<TraitProperties>
    }
  >,
): TraitProperties[] {
  const newTraits: Array<TraitProperties> = []

  traits.forEach(({ children, overrideName, ...rest }) => {
    if (children) {
      const parsedChildren = children.map((child) => {
        const childName = child.name!
        const parentName = rest.name!

        if (overrideName || child.overrideName) {
          child.name = childName.includes(parentName) ? childName : `${parentName}-${childName}`
        }

        child.parentName = parentName

        return child
      })

      newTraits.push(...parsedChildren)
    }

    newTraits.push(rest)
  })

  return newTraits
}
