import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { RawIcons } from '../../lib/raw-icons'
import {
  addStyleToDesktop,
  assembleTraitProperties,
  Devices,
  getDefaultTraitsValue,
  handleCssTrait,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleTraits } from '../traits/style'
import { StyleGuideTraits } from '../traits/style-guide'

class Width implements DomComponentConfiguration {
  config = {
    name: 'width',
    changeProp: true,
    label: 'Comprimento',
    type: 'slider',
    units: ['%', 'px'],
    default: { [Devices.mobile]: '100%', [Devices.desktop]: '100%' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'width',
      traitName: this.config.name,
    })
  }
}

class Height implements DomComponentConfiguration {
  config = {
    name: 'height',
    changeProp: true,
    label: 'Altura',
    type: 'slider',
    default: { [Devices.mobile]: '4px', [Devices.desktop]: '4px' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'borderBottomWidth',
      traitName: this.config.name,
    })
  }
}

class Align implements DomComponentConfiguration {
  config = {
    name: 'align',
    type: 'options',
    changeProp: true,
    label: 'Alinhamento',
    options: [
      {
        id: 'left',
        label: RawIcons.alignLeft,
        value: 'left',
      },
      {
        id: 'center',
        label: RawIcons.alignCenter,
        value: 'center',
      },
      {
        id: 'right',
        label: RawIcons.alignRight,
        value: 'right',
      },
    ],
    default: 'center',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    function addStyle(style: Record<string, string>) {
      addStyleToDesktop({
        component,
        style,
      })
    }

    component.on(`change:${this.config.name}`, (_, value: string) => {
      switch (value) {
        case 'center': {
          addStyle({ 'margin-left': 'auto', 'margin-right': 'auto' })
          break
        }
        case 'left': {
          addStyle({ 'margin-right': 'auto', 'margin-left': '0px' })

          break
        }
        case 'right': {
          addStyle({ 'margin-left': 'auto', 'margin-right': '0px' })
          break
        }
      }
    })
  }
}

class Color implements DomComponentConfiguration {
  config = {
    name: 'color',
    changeProp: true,
    label: 'Cor',
    type: 'color',
    default: { [Devices.mobile]: '#b7c2d2', [Devices.desktop]: '#b7c2d2' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'borderColor',
      traitName: this.config.name,
    })
  }
}

class MarginBottom implements DomComponentConfiguration {
  config = {
    name: 'margin-bottom',
    changeProp: true,
    label: 'Margem inferior',
    type: 'slider',
    min: -100,
    max: 100,
    step: 1,
    default: { [Devices.mobile]: '0px', [Devices.desktop]: '0px' },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    handleCssTrait({
      target: component,
      editor,
      cssProperty: 'marginBottom',
      traitName: this.config.name,
    })
  }
}

class DivisorTraits {
  width = new Width()
  height = new Height()
  align = new Align()
  color = new Color()
  marginBottom = new MarginBottom()
}

export function DivisorComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const divisorTraits = new DivisorTraits()
  const styleTraits = new StyleTraits()
  const sectors = selectSectors('shadow')

  const traits = assembleTraitProperties([
    divisorTraits.marginBottom.config,
    divisorTraits.width.config,
    divisorTraits.height.config,
    divisorTraits.align.config,
    styleTraits.borderStyle.config,
    divisorTraits.color.config,
    {
      name: 'presets',
      label: 'Pré-definições',
      type: 'group-divider',
      children: [styleGuideTraits.shadow.config],
    },
  ])

  return {
    id: 'cm-divisor',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return ['HR'].includes(el.tagName)
      },
      model: {
        defaults: {
          void: true,
          droppable: 0,
          editable: 1,
          tagName: 'hr',
          resizable: {
            cl: true,
            cr: true,
            tl: true,
            bl: true,
            bc: true,
            br: true,
            tc: true,
            tr: true,
            maxDim: 100,
            unitWidth: '%',
            step: 5,
            keyWidth: 'width',
            currentUnit: false,
          },
          stylableIds: sectors,
          attributes: { class: 'cm-divisor' },
          traits,
          ...getDefaultTraitsValue(traits),
        },
        getName() {
          return 'Divisor'
        },
        init() {
          divisorTraits.marginBottom.handler(this, editor)
          divisorTraits.width.handler(this, editor)
          divisorTraits.height.handler(this, editor)
          divisorTraits.align.handler(this, editor)
          styleTraits.borderStyle.handler(this, editor)
          divisorTraits.color.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
        },
      },
    },
  }
}
