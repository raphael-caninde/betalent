import type { Component, Editor, TraitProperties } from 'grapesjs'
import type { FileGalleryData } from '@/features/assets/files/ui'
import { BUTTON_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'
import { isValidElementNode } from '../../lib/editor-helpers'
import {
  addResponsiveStyle,
  addRuntimeTraits,
  assembleTraitProperties,
  Devices,
  getDefaultTraitsValue,
  getTraitsFromOptions,
  handleStyleGuideTrait,
  removeResponsiveStyle,
} from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { HrefTrait, TargetTrait } from '../traits/attribute'
import { StyleTraits } from '../traits/style'

const buttonModelName = 'cm-button2'
class ButtonText implements DomComponentConfiguration {
  config = {
    label: 'Texto do Botão',
    name: buttonModelName,
    changeProp: true,
    default: 'Enviar',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const name = this.config.name
    const initialTextValue = component.content || this.config.default
    component.set({ content: initialTextValue })

    component.on(`change:${name}`, (currentComponent: Component, value: string) => {
      currentComponent.set({ content: value })
      currentComponent.addAttributes({ name: value })
    })
  }
}
class StyleGuide implements DomComponentConfiguration {
  config = {
    label: 'Botão',
    name: BUTTON_STYLE_GUIDE_ATTRIBUTE,
    type: 'options',
    changeProp: true,
    options: [
      {
        id: crypto.randomUUID(),
        value: 'style1',
        label: '1',
      },
      {
        id: crypto.randomUUID(),
        value: 'style2',
        label: '2',
      },
      {
        id: crypto.randomUUID(),
        value: 'style3',
        label: '3',
      },
    ],
    default: 'style1',
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    const traitName = this.config.name
    const defaultValue = this.config.default

    handleStyleGuideTrait({
      attributeName: traitName,
      component,
      defaultValue,
      traitName,
    })
  }
}

class Width implements DomComponentConfiguration {
  config = {
    name: 'width',
    label: 'Largura total',
    changeProp: true,
    type: 'options',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Habilitar',
        value: '100%',
      },
      {
        id: crypto.randomUUID(),
        label: 'Desabilitar',
        value: 'max-content',
      },
    ],
    default: {
      [Devices.mobile]: 'max-content',
      [Devices.desktop]: 'max-content',
    },
    isStyle: true,
  } satisfies TraitProperties

  handler(component: Component, _editor: Editor) {
    component.on(`change:${this.config.name}`, (_, value: Record<string, string>) => {
      const data = {
        component,
        cssProperty: 'max-width',
        value,
      }

      if (value.remove) {
        removeResponsiveStyle(data)
        return
      }

      addResponsiveStyle(data)
    })
  }
}

class ScrollTo implements DomComponentConfiguration {
  config = {
    name: 'scroll-to',
    label: 'Alvo',
    changeProp: true,
    type: 'select-component',
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component) {
    component.on(`change:${this.config.name}`, (_, value: string) => {
      if (value === 'none') {
        component.removeAttributes('href')

        return
      }

      component.addAttributes({ href: `#${value}` })
    })
  }
}

class LinkFile implements DomComponentConfiguration {
  config = {
    name: 'link-file',
    label: 'Alvo',
    changeProp: true,
    type: 'assets',
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component) {
    component.on(`change:${this.config.name}`, (_, value: string) => {
      if (value === 'none') {
        component.removeAttributes('href')
        component.removeAttributes('download')
        component.removeAttributes('target')
        return
      }

      const valueAsObject: FileGalleryData = JSON.parse(value)
      component.addAttributes({
        href: `${valueAsObject.src}`,
        download: true,
        target: '_blank',
      })
    })
  }
}

class Action implements DomComponentConfiguration {
  config = {
    name: 'action',
    label: 'Ao clicar',
    changeProp: true,
    type: 'select',
    options: [
      {
        id: crypto.randomUUID(),
        label: 'Nada acontece',
        value: 'none',
      },
      {
        id: crypto.randomUUID(),
        label: 'Ir para',
        value: 'custom-url',
        traits: [new HrefTrait(), new TargetTrait()] as Array<DomComponentConfiguration>,
      },
      {
        id: crypto.randomUUID(),
        label: 'Scrollar para',
        value: 'scroll-to',
        traits: [new ScrollTo()] as Array<DomComponentConfiguration>,
      },
      {
        id: crypto.randomUUID(),
        label: 'Abrir Pop-up',
        value: 'open-popup',
      },
      {
        id: crypto.randomUUID(),
        label: 'Ir para o próximo nó do funil',
        value: 'redirect-to-checkout',
      },
      {
        id: crypto.randomUUID(),
        label: 'Vincular arquivo',
        value: 'link-file',
        traits: [new LinkFile()] as Array<DomComponentConfiguration>,
      },
    ],
    default: 'none',
  } satisfies TraitProperties

  handler(component: Component, editor: Editor) {
    const traitName = this.config.name
    const parentName = component.getTrait(traitName).attributes.parentName
    const traitsToAdd = getTraitsFromOptions(this.config.options, component.get(traitName))

    const getSourceIndex = () =>
      component.getTraits().findIndex((trait) => trait.getName() === traitName) || 1

    let runtimeTraits = addRuntimeTraits({
      traits: traitsToAdd,
      component,
      editor,
      sourceIndex: getSourceIndex(),
      parentName,
    })

    component.on(`change:${traitName}`, (_, value: string) => {
      runtimeTraits.forEach((trait) => component.removeTrait(trait))

      if (value === 'redirect-to-checkout') {
        component.removeAttributes('href')
        component.addClass('cm-checkout-button')
        component.removeClass('cm-button-open-popup')

        return
      }

      if (value === 'open-popup') {
        component.removeAttributes('href')
        component.addClass('cm-button-open-popup')
        component.removeClass('cm-checkout-button')

        return
      }

      component.removeClass('cm-checkout-button')
      component.removeClass('cm-button-open-popup')

      runtimeTraits = addRuntimeTraits({
        traits: getTraitsFromOptions(this.config.options, value),
        component,
        editor,
        sourceIndex: getSourceIndex(),
        parentName,
      })
    })
  }
}

class ButtonTraits {
  text = new ButtonText()
  width = new Width()
  action = new Action()
}

export function ButtonComponent(editor: Editor): DefineComponent {
  const styleGuide = new StyleGuide()
  const styleTraits = new StyleTraits()
  const buttonTraits = new ButtonTraits()
  const sectors = selectSectors(
    'background',
    'margin',
    'padding',
    'border',
    'borderRadius',
    'textShadow',
    'shadow',
  )

  return {
    id: 'cm-button',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.tagName === 'A' && el.classList.contains('cm-button')
      },
      extend: 'link',
      model: {
        defaults: {
          dropable: true,
          stylableIds: sectors,
          traits: assembleTraitProperties([
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuide.config],
            },
            {
              name: 'button-action',
              label: 'Ação do botão',
              type: 'group-divider',
              children: [buttonTraits.action.config],
            },
            {
              name: 'spacing-and-size',
              label: 'tamanho e espaçamento',
              type: 'group-divider',
              children: [buttonTraits.width.config, styleTraits.align.config],
            },
          ]),
          ...getDefaultTraitsValue([buttonTraits.width.config]),
          attributes: {
            'data-style-guide-button': 'style1',
          },
        },
        getName() {
          return 'Botão'
        },
        init() {
          styleGuide.handler(this, editor)
          styleTraits.align.handler(this, editor)
          buttonTraits.width.handler(this, editor)
          buttonTraits.action.handler(this, editor)
        },
      },
    },
  }
}

export function Button2Component(editor: Editor): DefineComponent {
  const styleGuide = new StyleGuide()
  const styleTraits = new StyleTraits()
  const buttonTraits = new ButtonTraits()
  const sectors = selectSectors(
    'typography',
    'background',
    'margin',
    'padding',
    'border',
    'borderRadius',
    'textShadow',
    'shadow',
  )

  return {
    id: buttonModelName,
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.tagName === 'BUTTON' || el.classList.contains('cm-form__submit-button')
      },
      extend: 'link',
      model: {
        defaults: {
          dropable: true,
          stylableIds: sectors,
          editable: false,
          traits: assembleTraitProperties([
            {
              name: 'text-content',
              label: 'Texto',
              type: 'group-divider',
              children: [buttonTraits.text.config],
            },
            {
              name: 'presets',
              label: 'Pré-definições',
              type: 'group-divider',
              children: [styleGuide.config],
            },
            {
              name: 'button-action',
              label: 'Ação do botão',
              type: 'group-divider',
              children: [buttonTraits.action.config],
            },
            {
              name: 'spacing-and-size',
              label: 'tamanho e espaçamento',
              type: 'group-divider',
              children: [buttonTraits.width.config, styleTraits.align.config],
            },
          ]),
          ...getDefaultTraitsValue([buttonTraits.width.config, buttonTraits.text.config]),
          attributes: {
            'data-style-guide-button': 'style1',
          },
        },
        getName() {
          return 'Botão'
        },
        init() {
          styleGuide.handler(this, editor)
          styleTraits.align.handler(this, editor)
          buttonTraits.width.handler(this, editor)
          buttonTraits.action.handler(this, editor)
          buttonTraits.text.handler(this, editor)
        },
      },
    },
  }
}
