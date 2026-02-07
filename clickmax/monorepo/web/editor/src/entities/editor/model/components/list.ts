//TODO: adicionar icones
//TODO: adicionar distancia entre texto e icone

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
import { StyleGuideTraits } from '../traits/style-guide'

class ListType implements DomComponentConfiguration {
  config = {
    name: 'type',
    label: 'Estilo de lista',
    type: 'options',
    default: 'disc',
    options: [
      { label: 'Nenhum', value: 'none', id: 'none' },
      { label: 'Ponto', value: 'disc', id: 'disc' },
      { label: 'Número', value: 'decimal', id: 'decimal' },
    ],
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:attributes:${name}`, (currentComponent: Component, value: string) => {
      const devices = component.em.Devices

      currentComponent.set('tagName', ['disc', 'none'].includes(value) ? 'ul' : 'ol')

      const selectedDevice = devices.getSelected()?.id || Devices.desktop

      devices.select(Devices.desktop, { silent: true })
      currentComponent.find('li').forEach((item) => {
        item.addStyle({ 'list-style-type': value })
      })
      devices.select(selectedDevice as string, { silent: true })
    })
  }
}

class RowGap implements DomComponentConfiguration {
  config = {
    type: 'slider',
    name: 'row-gap',
    label: 'Espaço entre linhas',
    changeProp: true,
    default: { [Devices.mobile]: '0px', [Devices.desktop]: '0px' },
    units: ['px'],
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'rowGap',
      traitName: this.config.name,
    })
  }
}

class ListTraits {
  type = new ListType()
  rowGap = new RowGap()
}

export function ListComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const listTraits = new ListTraits()
  const sectors = selectSectors('typography', 'background', 'padding', 'textShadow')

  return {
    id: 'cm-list',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-list')
      },
      extend: 'text',
      model: {
        defaults: {
          droppable: true,
          stylableIds: sectors,
          attributes: {
            class: 'cm-list',
            'data-style-guide-typography-content': 'small',
          },
          traits: assembleTraitProperties([
            listTraits.type.config,
            listTraits.rowGap.config,
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuideTraits.typographyContent.config],
            },
          ]),
          ...getDefaultTraitsValue([listTraits.type.config]),
        },
        getName() {
          return 'Lista'
        },
        init() {
          styleGuideTraits.typographyContent.handler(this, editor)
          listTraits.type.handler(this, editor)
          listTraits.rowGap.handler(this, editor)
        },
      },
    },
  }
}
