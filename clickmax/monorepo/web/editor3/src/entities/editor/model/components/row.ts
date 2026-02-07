import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import {
  addStyleToDesktop,
  assembleTraitProperties,
  Devices,
  getDefaultTraitsValue,
  handleCssTrait,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'

class Columns implements DomComponentConfiguration {
  config = {
    name: 'columns',
    label: 'Total de colunas',
    type: 'number-select',
    max: 12,
    min: 1,
    default: 1,
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    component.on('change:attributes:columns', (componentOnChange, value: string) => {
      const currentWrapperChildren = componentOnChange.components()

      let currentSize = currentWrapperChildren.length

      if (value === currentSize) {
        return
      }

      while (currentSize < Number(value)) {
        currentWrapperChildren.add({ type: 'cm-column' })
        currentSize++
      }

      while (currentSize > Number(value)) {
        currentWrapperChildren.pop()
        currentSize--
      }
    })
  }
}

export class InvertPosition implements DomComponentConfiguration {
  config = {
    name: 'invert-column',
    label: 'Inverter posição',
    type: 'checkbox',
    changeProp: true,
  }
  handler(component: Component) {
    component.on(`change:${this.config.name}`, (_, value: boolean) => {
      addStyleToDesktop({
        component,
        style: {
          'flex-direction': value ? 'row-reverse' : 'row',
        },
      })
    })
  }
}

class HorizontalGap implements DomComponentConfiguration {
  config = {
    name: 'column-gap',
    label: 'Espaçamento entre colunas',
    type: 'slider',
    min: 0,
    max: 200,
    step: 1,
    unit: 'px',
    default: { [Devices.mobile]: '80px', [Devices.desktop]: '80px' },
    changeProp: true,
    isStyle: true,
  } satisfies TraitProperties
  handler(component: Component, editor: Editor) {
    handleCssTrait({
      cssProperty: 'gap',
      editor,
      target: component,
      traitName: this.config.name,
    })
  }
}

class RowTraits {
  columns = new Columns()
  invertPosition = new InvertPosition()
  horizontalGap = new HorizontalGap()
}

export function RowComponent(editor: Editor): DefineComponent {
  const sectors = selectSectors(
    'alignmentRow',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )
  const rowTraits = new RowTraits()

  return {
    id: 'cm-row',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-row')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          resizable: {
            cl: false,
            cr: false,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
          },
          attributes: {
            columns: '',
            'column-gap': '',
            'show-rows': '',
            class: 'cm-row',
          },
          traits: assembleTraitProperties([
            {
              name: 'responsive',
              label: 'Seção responsiva',
              type: 'group-divider',
              children: [
                rowTraits.columns.config,
                rowTraits.invertPosition.config,
                rowTraits.horizontalGap.config,
              ],
            },
          ]),
          ...getDefaultTraitsValue([
            rowTraits.columns.config,
            rowTraits.horizontalGap.config,
            rowTraits.invertPosition.config,
          ]),
        },
        getName() {
          return 'Linha'
        },
        init() {
          rowTraits.columns.handler(this, editor)
          rowTraits.invertPosition.handler(this)
          rowTraits.horizontalGap.handler(this, editor)
        },
        updated(property) {
          if (['attributes', 'components'].includes(property)) {
            const currentWrapperChildren = this.components()

            if (this.getAttributes().columns !== currentWrapperChildren.length) {
              this.setAttributes({ columns: currentWrapperChildren.length })
            }
          }
        },
      },
    },
  }
}
