import type { Component, Editor, TraitProperties } from 'grapesjs'
import type { DomComponentConfiguration } from '../contracts'

class ShowElements implements DomComponentConfiguration {
  config = {
    name: 'data-show',
    label: 'Exibir',
    type: 'select-component',
    description:
      'Os itens serão exibidos quando chegar ao tempo configurado.Ex: botões, links, etc.',
    attributes: {
      multiSelect: true,
    },
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    let previousValue: string = component.getAttributes()[this.config.name] || ''

    component.on(`change:attributes:${this.config.name}`, (_, value: string) => {
      const elementsId = value.split(',')
      const previousElementsId = previousValue.split(',')

      const idsToRemove = previousElementsId.filter((id) => !elementsId.includes(id))

      const components = Array.from(new Set(elementsId.concat(previousElementsId)))
        .map((id) => editor.Components.getById(id))
        .filter(Boolean)

      components.forEach((currentComponent) => {
        if (idsToRemove.includes(currentComponent.getId())) {
          currentComponent.removeClass('start-hidden')

          return
        }

        currentComponent.addClass('start-hidden')
      })

      previousValue = value
    })
  }
}

class HideElements implements DomComponentConfiguration {
  config = {
    name: 'data-hide',
    label: 'Esconder',
    type: 'select-component',
    description:
      'Os itens serão escondidos quando chegar ao tempo configurado.Ex: botões, links, etc.',
    attributes: {
      multiSelect: true,
    },
  } satisfies TraitProperties

  handler() {}
}

export class ToggleElementTraits {
  show = new ShowElements()
  hide = new HideElements()
}
