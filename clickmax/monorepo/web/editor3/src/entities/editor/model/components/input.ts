import type { Editor, TraitProperties } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import { assembleTraitProperties } from '../../lib/traits-helpers'
import type { DefineComponent, DomComponentConfiguration } from '../contracts'
import { selectSectors } from '../sectors'
import { StyleGuideTraits } from '../traits/style-guide'

class Placeholder implements DomComponentConfiguration {
  config = {
    name: 'placeholder',
    label: 'Placeholder',
  } satisfies TraitProperties

  handler() {}
}

class Value implements DomComponentConfiguration {
  config = {
    name: 'value',
    label: 'Valor',
  } satisfies TraitProperties

  handler() {}
}

class InputTraits {
  placeholder = new Placeholder()
  value = new Value()
}

export function InputComponent(editor: Editor): DefineComponent {
  const styleGuideTraits = new StyleGuideTraits()
  const inputTraits = new InputTraits()
  const sectors = selectSectors(
    'typography',
    'margin',
    'padding',
    'background',
    'borderRadius',
    'border',
    'shadow',
  )

  return {
    id: 'cm-input',
    definition: {
      extend: 'input',
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-input')
      },
      model: {
        defaults: {
          dropable: true,
          stylableIds: sectors,
          attributes: { 'data-style-guide-typography-content': 'small' },
          traits: assembleTraitProperties([
            inputTraits.placeholder.config,
            inputTraits.value.config,
            {
              name: 'presets',
              label: 'Pré-definições',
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
          return 'Input'
        },
        init() {
          styleGuideTraits.corner.handler(this, editor)
          styleGuideTraits.typographyContent.handler(this, editor)
          styleGuideTraits.shadow.handler(this, editor)
          styleGuideTraits.border.handler(this, editor)
        },
      },
    },
  }
}
