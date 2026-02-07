import type { Component, Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class Option implements DomComponentConfiguration {
  config = {
    name: 'options',
    label: 'Opções',
    type: 'stack',
    changeProp: true,
    getValue({ component }) {
      return component.components().map((currentComponent: Component) => ({
        value: currentComponent.getAttributes().value || '',
        label: currentComponent.getInnerHTML(),
      }))
    },
    setValue: ({ component, value, emitUpdate }) => {
      component.components(
        value.map((currentValue: { label: string; value: string }) => ({
          type: 'option',
          content: currentValue.label,
          attributes: { value: currentValue.value },
        })),
      )

      emitUpdate()
    },
  } satisfies TraitProperties

  handler() {}
}

class SelectTraits {
  option = new Option()
}

export function SelectComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const selectTraits = new SelectTraits()
  const sectors = selectSectors(
    'typography',
    'background',
    'padding',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-select',
    definition: {
      extend: 'select',
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return ['SELECT'].includes(el.tagName)
      },
      model: {
        defaults: {
          stylableIds: sectors,
          attributes: {
            'data-style-guide-typography-content': 'small',
          },
          traits: assembleTraitProperties([
            selectTraits.option.config,
            {
              name: 'presets',
              label: 'Predefinições',
              type: 'group-divider',
              children: [
                styleGuideTraits.shadow.config,
                styleGuideTraits.border.config,
                styleGuideTraits.corner.config,
                styleGuideTraits.typographyContent.config,
              ],
            },
          ]),
        },
        getName() {
          return 'Seletor'
        },
        init() {
          styleGuideTraits.typographyContent.handler(this, editor)
        },
      },
    },
  }
}
