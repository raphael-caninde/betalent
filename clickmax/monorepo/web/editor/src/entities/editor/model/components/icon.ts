import type { Component, Editor, TraitProperties } from 'grapesjs'

import { isValidElementNode } from '../../lib/editor-helpers'
import {
  assembleTraitProperties,
  Devices,
  getDefaultTraitsValue,
  handleCssTrait,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'

class Icon implements DomComponentConfiguration {
  config = {
    name: 'data-icon',
    label: 'Seletor de ícone',
    type: 'icon',
    default: 'fa-house',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.set(`${name}`, component.getAttributes()['data-icon'] || this.config.default)

    component.on(`change:attributes:${name}`, (_, value: string) => {
      component.setClass(`fa-solid ${value} cm-icon`)
    })
  }
}

class Color implements DomComponentConfiguration {
  config = {
    isStyle: true,
    name: 'color',
    label: 'Cor',
    type: 'color',
    changeProp: true,
    default: { [Devices.mobile]: '', [Devices.desktop]: '' },
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'color',
      traitName: this.config.name,
    })
  }
}

class Size implements DomComponentConfiguration {
  config = {
    name: 'size',
    changeProp: true,
    label: 'Tamanho',
    type: 'slider',
    units: ['px', '%'],
    isStyle: true,
    default: { [Devices.mobile]: '20px', [Devices.desktop]: '20px' },
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'fontSize',
      traitName: this.config.name,
    })
  }
}

class IconTraits {
  icon = new Icon()
  color = new Color()
  size = new Size()
}

export function IconComponent(editor: Editor): DefineComponent {
  const iconTraits = new IconTraits()
  const stylable = selectSectors('margin')

  return {
    id: 'cm-icon',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return (el.tagName === 'I' || el.tagName === 'SVG') && el.classList.contains('cm-icon')
      },
      model: {
        getName() {
          return 'Ícone'
        },
        defaults: {
          stylableIds: stylable,
          textable: true,
          resizable: false,
          attributes: { class: 'cm-icon' },
          traits: assembleTraitProperties([
            iconTraits.icon.config,
            iconTraits.color.config,
            iconTraits.size.config,
          ]),
          ...getDefaultTraitsValue([iconTraits.icon.config]),
        },
        init() {
          iconTraits.icon.handler(this, editor)
          iconTraits.color.handler(this, editor)
          iconTraits.size.handler(this, editor)
        },
      },
    },
  }
}
