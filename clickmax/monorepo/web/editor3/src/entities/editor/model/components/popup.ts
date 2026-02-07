import type { Component, Editor, TraitProperties } from 'grapesjs'
import { getAllValidComponents, isValidElementNode } from '../../lib/editor-helpers'
import {
  addStyleToDesktop,
  assembleTraitProperties,
  getDefaultTraitsValue,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleTraits } from '../traits/style'
import { StyleGuideTraits } from '../traits/style-guide'

interface HTMLElementCheck extends HTMLElement {
  type?: string
}

export class ClosePagePopup implements DomComponentConfiguration {
  config = {
    name: 'close-page',
    label: 'Ao tentar sair ou fechar a página',
    type: 'options',
    default: 'hidden',
    options: [
      { id: 'show', label: 'Habilitar', value: 'show' },
      { id: 'hidden', label: 'Desabilitar', value: 'hidden' },
    ],
  }
  handler(_component: Component) {}
}

class Background implements DomComponentConfiguration {
  config = {
    name: 'background',
    label: 'Cor do fundo',
    type: 'color',
    changeProp: true,
    default: '#FFFFFF',
  } satisfies TraitProperties
  handler(component: Component, _editor: Editor) {
    component.on(`change:${this.config.name}`, (_, value: string) => {
      const percentage: string = component.get('percentage') || '100'
      const progressBarBackground: string = component.get('background')
      const gradientColorBackground = `linear-gradient(to right, ${progressBarBackground} ${percentage}%, ${value} ${percentage}%)`

      addStyleToDesktop({
        component,
        style: {
          background: gradientColorBackground,
        },
      })
    })
  }
}

export class LoadPagePopup implements DomComponentConfiguration {
  config = {
    name: 'on-load',
    label: 'Ao terminar de carregar a página',
    type: 'options',
    default: 'hide',
    options: [
      { id: 'show', label: 'Habilitar', value: 'show' },
      { id: 'hide', label: 'Desabilitar', value: 'hide' },
    ],
  }
  handler(_component: Component) {}
}

class OnArrivalComponentPopup implements DomComponentConfiguration {
  config = {
    name: 'on-see',
    label: 'Ao chegar em um elemento da tela',
    type: 'select',
    options: [{ id: 'none', label: 'Nenhum elemento selecionado', value: 'none' }],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    editor.on(`change:${this.config.name}`, () => this.updateOptions(component, editor))
    editor.onReady(() => {
      this.updateOptions(component, editor)
    })
  }
  updateOptions(component: Component, editor: Editor) {
    const options = getAllValidComponents(editor)
    const trait = component.getTrait('on-see')
    if (trait) {
      trait.set('options', [
        { id: 'none', label: 'Nenhum elemento selecionado', value: 'none' },
        ...options.map((option) => ({
          id: option.value,
          label: option.label,
          value: option.value,
        })),
      ])
    }
  }
}

class OnClickComponentPopup implements DomComponentConfiguration {
  config = {
    name: 'when-click',
    label: 'Ao clicar em um elemento da tela',
    type: 'select',
    options: [{ id: 'none', label: 'Nenhum elemento selecionado', value: 'none' }],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    editor.on(`change:${this.config.name}`, () => this.updateOptions(component, editor))
    editor.onReady(() => {
      this.updateOptions(component, editor)
    })
  }
  updateOptions(component: Component, editor: Editor) {
    const options = getAllValidComponents(editor)
    const trait = component.getTrait('when-click')
    if (trait) {
      trait.set('options', [
        { id: 'none', label: 'Nenhum elemento selecionado', value: 'none' },
        ...options.map((option) => ({
          id: option.value,
          label: option.label,
          value: option.value,
        })),
      ])
    }
  }
}

class PopupTraits {
  closePagePopup = new ClosePagePopup()
  loadPagePopup = new LoadPagePopup()
  onArrivalComponentPopup = new OnArrivalComponentPopup()
  onClickComponentPopup = new OnClickComponentPopup()
}

class BackgroundTrait {
  background = new Background()
}

export function PopupContent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const sectors = selectSectors(
    'alignmentColumn',
    'dimensions',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-popup-content',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-popup-content')
      },
      model: {
        defaults: {
          stylableIds: sectors,
          attributes: { class: 'cm-popup-content' },
          resizable: {
            cl: true,
            cr: true,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
            maxDim: 200,
            unitWidth: '%',
            step: 10,
            keyWidth: 'width',
            currentUnit: false,
          },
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
          ]),
          ...getDefaultTraitsValue([]),
        },
        getName() {
          return 'Pop-up'
        },
        init() {
          this.innerHTML = '<div class="cm-popup-content"></div>'
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
        },
      },
      view: {
        updateContent() {
          const content = this.model.get('content')
          this.$('.cm-popup-content').html(content || '')
        },
      },
    },
  }
}

export function PopupOverlay(): DefineComponent {
  return {
    id: 'cm-popup-overlay',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-popup-overlay')
      },
      model: {
        defaults: {
          delegate: {
            remove: (component) => component.closestType('cm-popup'),
          },
        },
        getName() {
          return 'Popup overlay'
        },
      },
    },
  }
}

export function Popup(editor: Editor): DefineComponent {
  const popupTraits = new PopupTraits()
  const backgroundTrait = new BackgroundTrait()
  const sectors = selectSectors('padding', 'dimensions', 'borderRadius')

  return {
    id: 'cm-popup-modal',
    definition: {
      isComponent(el: HTMLElementCheck) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-popup-modal')
      },
      model: {
        defaults: {
          traits: assembleTraitProperties([
            {
              name: 'popup-config',
              label: 'Quando abrir o pop up',
              type: 'group-divider',
              children: [
                popupTraits.closePagePopup.config,
                popupTraits.loadPagePopup.config,
                popupTraits.onArrivalComponentPopup.config,
                popupTraits.onClickComponentPopup.config,
              ],
            },
            backgroundTrait.background.config,
          ]),
          stylableIds: sectors,
          resizable: {
            cl: true,
            cr: true,
            tl: false,
            bl: false,
            bc: false,
            br: false,
            tc: false,
            tr: false,
            maxDim: 200,
            unitWidth: 'px',
            step: 10,
            keyWidth: 'width',
            currentUnit: false,
          },
          ...getDefaultTraitsValue([
            backgroundTrait.background.config,
            popupTraits.onArrivalComponentPopup.config,
            popupTraits.onClickComponentPopup.config,
          ]),
          delegate: {
            remove: (component) => component.closestType('cm-popup'),
          },
        },
        getName() {
          return 'Popup'
        },
        init() {
          backgroundTrait.background.handler(this, editor)
          popupTraits.onArrivalComponentPopup.handler(this, editor)
          popupTraits.onClickComponentPopup.handler(this, editor)
        },
      },
      view: {
        init() {},
      },
    },
  }
}

export function PopupComponent(): DefineComponent {
  const selectors = selectSectors('padding')
  const styleTraits = new StyleTraits()

  const traits = assembleTraitProperties([
    {
      name: 'image-settings',
      label: 'Configurações da imagem de popup',
      type: 'group-divider',
      children: [
        {
          name: 'upload',
          type: 'upload-image',
          label: 'Upload da imagem',
          labelButton: 'Adicionar imagem',
        },
        styleTraits.fit.config,
      ],
    },
  ])

  return {
    id: 'cm-popup',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return
        return el.classList.contains('cm-popup')
      },
      model: {
        defaults: {
          traits,
          ...getDefaultTraitsValue(traits),
          stylableIds: selectors,
          removable: false,
          droppable: true,
        },
        getName() {
          return 'Popup wrapper'
        },
      },
    },
  }
}
