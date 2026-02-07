import type { Component, TraitProperties } from 'grapesjs'
import type { DomComponentConfiguration } from '../contracts'

export class HrefTrait implements DomComponentConfiguration {
  config = {
    name: 'href',
    label: 'URL',
    type: 'url',
    placeholder: 'https://',
  } satisfies TraitProperties
  handler() {}
}

export class TargetTrait implements DomComponentConfiguration {
  config = {
    name: 'target',
    changeProp: true,
    label: 'Abrir em uma nova janela',
    type: 'checkbox',
  }
  handler(component: Component) {
    component.on(`change:${this.config.name}`, (_, value: boolean) => {
      if (value) {
        component.addAttributes({ target: '_blank' })
      } else {
        component.removeAttributes('target')
      }
    })
  }
}

export class AttributeTraits {
  href = new HrefTrait()
  target = new TargetTrait()
}
