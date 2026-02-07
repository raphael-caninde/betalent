import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties, getDefaultTraitsValue } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'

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

class CheckboxBorderColor implements DomComponentConfiguration {
  config = {
    label: 'Cor da borda',
    name: 'data-border-color',
    changeProp: true,
    default: '',
    type: 'color',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-border-color': value })
    })
  }
}

class CheckboxBackgroundColor implements DomComponentConfiguration {
  config = {
    label: 'Cor do fundo ativo',
    name: 'data-background-color',
    changeProp: true,
    default: '',
    type: 'color',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-background-color': value })
    })
  }
}

class CheckboxCheckColor implements DomComponentConfiguration {
  config = {
    label: 'Cor check interno',
    name: 'data-check-color',
    changeProp: true,
    default: '',
    type: 'color',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-check-color': value })
    })
  }
}

class CheckboxWidth implements DomComponentConfiguration {
  config = {
    label: 'Tamanho',
    name: 'data-width',
    changeProp: true,
    default: '17px',
    type: 'slider',
    units: ['px'],
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.addAttributes({ 'data-width': value })
    })
  }
}

class CheckboxTraits {
  orderBump = new ButtonSelectOrderBump()
  checkboxBorderColor = new CheckboxBorderColor()
  checkboxBackgroundColor = new CheckboxBackgroundColor()
  checkboxCheckColor = new CheckboxCheckColor()
  checkboxWidth = new CheckboxWidth()
}

export function CheckmarkCheckboxComponent(editor: Editor): DefineComponent {
  const checkboxTraits = new CheckboxTraits()

  return {
    id: 'cm-checkmark-checkbox',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-checkmark-checkbox')
      },
      model: {
        defaults: {
          traits: assembleTraitProperties([
            {
              name: 'orderbump-product',
              label: 'Vincular ao order bump',
              type: 'group-divider',
              children: [checkboxTraits.orderBump.config],
            },
            {
              name: 'checkmark-color',
              label: 'Cor checkmark',
              type: 'group-divider',
              children: [
                checkboxTraits.checkboxBorderColor.config,
                checkboxTraits.checkboxBackgroundColor.config,
                checkboxTraits.checkboxCheckColor.config,
              ],
            },
            {
              name: 'checkmark-width',
              label: 'Tamanho',
              type: 'group-divider',
              children: [checkboxTraits.checkboxWidth.config],
            },
          ]),
          ...getDefaultTraitsValue([
            checkboxTraits.orderBump.config,
            checkboxTraits.checkboxBorderColor.config,
            checkboxTraits.checkboxBackgroundColor.config,
            checkboxTraits.checkboxCheckColor.config,
            checkboxTraits.checkboxWidth.config,
          ]),
        },
        getName() {
          return 'Orderbump independente (checkmark)'
        },
        init() {
          checkboxTraits.orderBump.handler(this, editor)
          checkboxTraits.checkboxBorderColor.handler(this, editor)
          checkboxTraits.checkboxBackgroundColor.handler(this, editor)
          checkboxTraits.checkboxCheckColor.handler(this, editor)
          checkboxTraits.checkboxWidth.handler(this, editor)
        },
      },
    },
  }
}
