import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

interface HTMLElementCheck extends HTMLElement {
  type?: string
}

class ButtonSelectOrderBump implements DomComponentConfiguration {
  config = {
    label: 'Produto adicionado',
    name: 'data-orderbump-id',
    changeProp: true,
    default: '',
    type: 'select-orderBump',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-orderbump-id': value })
    })
  }
}

class ButtonSelectText implements DomComponentConfiguration {
  config = {
    label: 'Produto adicionado',
    name: 'data-text-selected',
    changeProp: true,
    default: 'Remover produto',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-text-selected': value })
    })
  }
}

class ButtonUnselectText implements DomComponentConfiguration {
  config = {
    label: 'Adicionar produto',
    name: 'data-text-unselected',
    changeProp: true,
    default: 'Adicionar produto',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name
    const initialTextValue = component.content || this.config.default
    component.set({ content: initialTextValue })

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.set({ content: value })
      currentComponent.addAttributes({ 'data-text-unselected': value })
    })
  }
}

class ButtonTraits {
  selected = new ButtonSelectText()
  unselected = new ButtonUnselectText()
  orderBump = new ButtonSelectOrderBump()
}

export function CheckmarkButtonComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const buttonTraits = new ButtonTraits()
  const sectors = selectSectors(
    'typography',
    'dimensions',
    'background',
    'margin',
    'padding',
    'border',
    'borderRadius',
    'textShadow',
    'shadow',
  )

  return {
    id: 'cm-checkmark-button',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-checkmark-button')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [
                styleGuideTraits.corner.config,
                styleGuideTraits.border.config,
                styleGuideTraits.shadow.config,
              ],
            },
            {
              name: 'orderbump-product',
              label: 'Vincular ao order bump',
              type: 'group-divider',
              children: [buttonTraits.orderBump.config],
            },
            {
              name: 'text-content',
              label: 'Texto',
              type: 'group-divider',
              children: [buttonTraits.selected.config, buttonTraits.unselected.config],
            },
          ]),
          ...getDefaultTraitsValue([
            buttonTraits.selected.config,
            buttonTraits.unselected.config,
            buttonTraits.orderBump.config,
          ]),
        },
        getName() {
          return 'Orderbump independente (botão)'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          buttonTraits.selected.handler(this, editor)
          buttonTraits.unselected.handler(this, editor)
          buttonTraits.orderBump.handler(this, editor)
        },
      },
    },
  }
}
